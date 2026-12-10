import * as Astronomy from 'astronomy-engine';
import { ARCSECOND_DEG } from './fold.ts';

export const SAMPLE_STEP_MS = 6 * 60 * 60 * 1000;
const MERGE_MS = 2000;

export interface RootHit {
  time: Date;
  sense: 'ascending' | 'descending';
}

function searchAscending(
  fn: (t: Astronomy.AstroTime) => number,
  t1: Astronomy.AstroTime,
  t2: Astronomy.AstroTime,
  y1: number,
  y2: number,
): Astronomy.AstroTime | null {
  try {
    return Astronomy.Search(fn, t1, t2, {
      dt_tolerance_seconds: 1,
      init_f1: y1,
      init_f2: y2,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    if (message.includes('Excessive iteration in Search')) return null;
    throw err;
  }
}

function accept(fn: (t: Astronomy.AstroTime) => number, time: Astronomy.AstroTime): boolean {
  return Math.abs(fn(time)) < ARCSECOND_DEG;
}

/**
 * Корень на отрезке [t1, t2], если свёрнутая функция меняет знак.
 * После находки модуль свёрнутого остатка должен быть меньше 1 угловой секунды.
 */
export function rootOnBracket(
  fn: (t: Astronomy.AstroTime) => number,
  t1: Date,
  t2: Date,
  y1: number,
  y2: number,
): RootHit | null {
  const start = Astronomy.MakeTime(t1);
  const end = Astronomy.MakeTime(t2);
  let sense: 'ascending' | 'descending' | null = null;
  let found: Astronomy.AstroTime | null = null;

  if (y1 === 0) {
    if (!accept(fn, start)) return null;
    if (y2 < 0) sense = 'descending';
    else if (y2 > 0) sense = 'ascending';
    else return null;
    return { time: new Date(start.date.getTime()), sense };
  }

  if (y1 < 0 && y2 >= 0) {
    sense = 'ascending';
    found = searchAscending(fn, start, end, y1, y2);
  } else if (y1 > 0 && y2 <= 0) {
    sense = 'descending';
    // Нисходящий нуль той же функции ищется как восходящий нуль функции t => -fn(t).
    // Это следствие контракта Search: он ищет только восходящий нуль, не отдельная функция библиотеки.
    found = searchAscending((t) => -fn(t), start, end, -y1, -y2);
  } else {
    return null;
  }

  if (!found || sense === null || !accept(fn, found)) return null;
  return { time: new Date(found.date.getTime()), sense };
}

export function sampleTimes(start: Date, end: Date): Date[] {
  const times: Date[] = [];
  const endMs = end.getTime();
  for (let ms = start.getTime(); ms <= endMs; ms += SAMPLE_STEP_MS) {
    times.push(new Date(ms));
  }
  if (times.length === 0 || times[times.length - 1].getTime() !== endMs) {
    times.push(new Date(endMs));
  }
  return times;
}

export function rootsInInterval(
  start: Date,
  end: Date,
  fn: (t: Astronomy.AstroTime) => number,
  prepared?: { times: Date[]; values: number[] },
): RootHit[] {
  const times = prepared?.times ?? sampleTimes(start, end);
  const values = prepared?.values ?? times.map((time) => fn(Astronomy.MakeTime(time)));
  const found: RootHit[] = [];
  const startMs = start.getTime();
  const endMs = end.getTime();
  for (let i = 0; i < times.length - 1; i += 1) {
    const hit = rootOnBracket(fn, times[i], times[i + 1], values[i], values[i + 1]);
    if (!hit) continue;
    const ms = hit.time.getTime();
    if (ms < startMs || ms >= endMs) continue;
    found.push(hit);
  }
  return mergeHits(found);
}

function mergeHits(hits: RootHit[]): RootHit[] {
  const sorted = [...hits].sort((a, b) => a.time.getTime() - b.time.getTime());
  const kept: RootHit[] = [];
  for (const hit of sorted) {
    const duplicate = kept.some(
      (prev) => prev.sense === hit.sense && Math.abs(prev.time.getTime() - hit.time.getTime()) < MERGE_MS,
    );
    if (!duplicate) kept.push(hit);
  }
  return kept;
}

export function mergeByKey<T extends { time: Date }>(items: T[], key: (item: T) => string): T[] {
  const sorted = [...items].sort((a, b) => a.time.getTime() - b.time.getTime());
  const kept: T[] = [];
  for (const item of sorted) {
    const id = key(item);
    const duplicate = kept.some(
      (prev) => key(prev) === id && Math.abs(prev.time.getTime() - item.time.getTime()) < MERGE_MS,
    );
    if (!duplicate) kept.push(item);
  }
  return kept;
}
