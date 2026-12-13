import * as Astronomy from 'astronomy-engine';
import { addMoscowDays, formatMoscowClock, moscowParts } from './clock.ts';
import type { AngleEvent, IngressEvent, PhaseEvent, StationEvent, WeekSky } from './events.ts';
import { eclipticOf, signIndex } from './place.ts';
import {
  ANGLE_HOLDS,
  BODIES,
  BODILY,
  NATURE_CLAUSE,
  PHASE_GENITIVE,
  PHASE_GIVES,
  PHASE_NAME,
  PHASE_WINDOW,
  QUIET_DAY,
  SIGN_IN,
  SIGN_INTO,
  SIGNS,
  TONE_BODILY,
  TONE_DISHARMONIC,
  TONE_EQUALITY,
  TONE_HARMONIC,
  type BodyId,
} from './lexicon.ts';

export interface DayReading {
  label: string;
  lines: string[];
}

export interface WeekReading {
  range: string;
  lead: string[];
  days: DayReading[];
}

const WEEKDAY_RU: Record<string, string> = {
  Monday: 'понедельник',
  Tuesday: 'вторник',
  Wednesday: 'среда',
  Thursday: 'четверг',
  Friday: 'пятница',
  Saturday: 'суббота',
  Sunday: 'воскресенье',
};

const MALEFIC = new Set<BodyId>(['Mars', 'Saturn']);
const BENEFIC = new Set<BodyId>(['Venus', 'Jupiter']);

const dayMonth = new Intl.DateTimeFormat('ru-RU', {
  timeZone: 'Europe/Moscow',
  day: 'numeric',
  month: 'long',
});

function dayKey(date: Date): string {
  const parts = moscowParts(date);
  return `${parts.year}-${parts.month}-${parts.day}`;
}

function dayMonthLabel(date: Date): string {
  return dayMonth.format(date);
}

function whenLabel(date: Date): string {
  return `${dayMonthLabel(date)}, ${formatMoscowClock(date)}`;
}

function toneOf(event: AngleEvent): string {
  if (event.kind === 'conjunction') return event.caption === BODILY ? TONE_BODILY : TONE_EQUALITY;
  if (event.kind === 'sextile' || event.kind === 'trine') return TONE_HARMONIC;
  return TONE_DISHARMONIC;
}

export function angleSentence(event: AngleEvent, clock: string): string {
  const natures = [NATURE_CLAUSE[event.body1], NATURE_CLAUSE[event.body2]].filter((item): item is string => Boolean(item));
  const tail = natures.length > 0 ? ` ${natures.join(', ')}.` : '';
  return `${clock}. ${BODIES[event.body1].name} и ${BODIES[event.body2].name} — ${event.name}. ${toneOf(event)}.${tail}`;
}

function ingressSentence(event: IngressEvent): string {
  const clock = formatMoscowClock(event.time);
  if (event.body === 'Moon') {
    return `${clock}. Луна входит ${SIGN_INTO[event.signIndex]}, знак ${SIGNS[event.signIndex].temperament}.`;
  }
  const retro = event.direction === 'retrograde' ? ', попятное' : '';
  return `${clock}. ${BODIES[event.body].name} входит ${SIGN_INTO[event.signIndex]}${retro}.`;
}

function phaseTitle(quarter: PhaseEvent['quarter']): string {
  const name = PHASE_NAME[quarter];
  return name.charAt(0).toUpperCase() + name.slice(1);
}

function phaseSentence(event: PhaseEvent): string {
  return `${formatMoscowClock(event.time)}. ${phaseTitle(event.quarter)}: дальше Луна даёт ${PHASE_GIVES[event.quarter]}.`;
}

function classical(body: BodyId): boolean {
  return NATURE_CLAUSE[body] !== undefined;
}

function stationSentence(event: StationEvent): string {
  const speed = event.speed === 'falls' ? 'скорость падает' : 'скорость растёт';
  return `${formatMoscowClock(event.time)}. ${BODIES[event.body].name} на стоянии, ${speed}.`;
}

function quarterAt(instant: Date): 0 | 1 | 2 | 3 {
  const origin = new Date(instant.getTime() - 40 * 24 * 60 * 60 * 1000);
  let cursor = Astronomy.SearchMoonQuarter(origin);
  let prev: Astronomy.MoonQuarter | null = null;
  for (let hop = 0; hop < 12; hop += 1) {
    if (cursor.time.date.getTime() > instant.getTime()) break;
    prev = cursor;
    cursor = Astronomy.NextMoonQuarter(cursor);
  }
  if (!prev || prev.quarter < 0 || prev.quarter > 3) throw new Error('четверть Луны не найдена');
  return prev.quarter as 0 | 1 | 2 | 3;
}

function otherBody(event: AngleEvent): BodyId | null {
  if (event.body1 !== 'Sun' && event.body1 !== 'Moon') return event.body1;
  if (event.body2 !== 'Sun' && event.body2 !== 'Moon') return event.body2;
  return null;
}

function luminaryWith(angles: readonly AngleEvent[], kinds: Set<BodyId>): AngleEvent | null {
  const found = angles
    .filter((event) => {
      const other = otherBody(event);
      return other !== null && kinds.has(other);
    })
    .sort((a, b) => a.time.getTime() - b.time.getTime());
  return found[0] ?? null;
}

function seasonLines(sky: WeekSky): string[] {
  const sun = sky.positions.find((row) => row.body === 'Sun');
  if (!sun) throw new Error('нет Солнца');
  const ingresses = sky.ingresses.filter((event) => event.body === 'Sun').sort((a, b) => a.time.getTime() - b.time.getTime());
  if (ingresses.length === 0) {
    return [`На этой неделе Солнце ${SIGN_IN[sun.signIndex]}: сезон ${SIGNS[sun.signIndex].temperament}.`];
  }
  const lines = [`До входа Солнца сезон ${SIGNS[sun.signIndex].temperament}.`];
  for (const event of ingresses) {
    lines.push(
      `${whenLabel(event.time)}. Солнце входит ${SIGN_INTO[event.signIndex]}: дальше сезон ${SIGNS[event.signIndex].temperament}.`,
    );
  }
  return lines;
}

function moonLines(sky: WeekSky): string[] {
  const later = sky.phases.filter((event) => event.time.getTime() > sky.start.getTime());
  const atStart = sky.phases.filter((event) => event.time.getTime() <= sky.start.getTime());
  if (later.length === 0 && atStart.length === 0) {
    return [`Луна даёт ${PHASE_GIVES[quarterAt(sky.start)]}.`];
  }
  const lines: string[] = [];
  if (atStart.length > 0) {
    const phase = atStart[0];
    lines.push(`В начале недели ${PHASE_NAME[phase.quarter]}: Луна даёт ${PHASE_GIVES[phase.quarter]}. ${PHASE_WINDOW}`);
  } else {
    lines.push(`До ${PHASE_GENITIVE[later[0].quarter]} Луна даёт ${PHASE_GIVES[quarterAt(sky.start)]}.`);
  }
  for (const phase of later) {
    lines.push(`${dayMonthLabel(phase.time)}, ${PHASE_NAME[phase.quarter]}: дальше Луна даёт ${PHASE_GIVES[phase.quarter]}. ${PHASE_WINDOW}`);
  }
  return lines;
}

function rangeLabel(start: Date): string {
  const last = addMoscowDays(start, 6);
  const from = moscowParts(start);
  const to = moscowParts(last);
  if (from.month === to.month && from.year === to.year) {
    const month = dayMonth.format(last).split(' ').slice(1).join(' ');
    return `${from.day}–${to.day} ${month}`;
  }
  return `${dayMonthLabel(start)} — ${dayMonthLabel(last)}`;
}

function dayLabel(date: Date): string {
  const weekday = WEEKDAY_RU[moscowParts(date).weekday];
  if (!weekday) throw new Error('неизвестный день недели');
  return `${weekday}, ${dayMonthLabel(date)}`;
}

export function composeForecast(sky: WeekSky): WeekReading {
  const lead = [...seasonLines(sky), ...moonLines(sky)];
  const sunMoon = sky.angles
    .filter((event) => event.body1 === 'Sun' && event.body2 === 'Moon')
    .sort((a, b) => a.time.getTime() - b.time.getTime());
  for (const event of sunMoon) lead.push(angleSentence(event, whenLabel(event.time)));
  if (sunMoon.length > 0) lead.push(ANGLE_HOLDS);
  for (const event of [luminaryWith(sky.angles, MALEFIC), luminaryWith(sky.angles, BENEFIC)]) {
    if (event) lead.push(angleSentence(event, whenLabel(event.time)));
  }

  const days: DayReading[] = [];
  for (let index = 0; index < 7; index += 1) {
    const dayStart = addMoscowDays(sky.start, index);
    const key = dayKey(dayStart);
    const moonSign = signIndex(eclipticOf('Moon', dayStart).lon);
    const timed: { time: number; text: string }[] = [];
    for (const event of sky.ingresses) {
      if (dayKey(event.time) === key && classical(event.body)) timed.push({ time: event.time.getTime(), text: ingressSentence(event) });
    }
    for (const event of sky.angles) {
      if (dayKey(event.time) === key && classical(event.body1) && classical(event.body2)) {
        timed.push({ time: event.time.getTime(), text: angleSentence(event, formatMoscowClock(event.time)) });
      }
    }
    for (const event of sky.phases) {
      if (dayKey(event.time) === key) timed.push({ time: event.time.getTime(), text: phaseSentence(event) });
    }
    for (const event of sky.stations) {
      if (dayKey(event.time) === key && classical(event.body)) timed.push({ time: event.time.getTime(), text: stationSentence(event) });
    }
    timed.sort((a, b) => a.time - b.time);
    const lines = [`Утром Луна ${SIGN_IN[moonSign]}.`, ...timed.map((item) => item.text)];
    if (timed.length === 0) lines.push(QUIET_DAY);
    days.push({ label: dayLabel(dayStart), lines });
  }

  return { range: rangeLabel(sky.start), lead, days };
}
