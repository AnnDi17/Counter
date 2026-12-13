import * as Astronomy from 'astronomy-engine';
import type { WeekSky } from './events.ts';
import { foldLongitude } from './fold.ts';
import { eclipticOf, signIndex } from './place.ts';
import { rootsInInterval } from './search.ts';
import { SIGN_NAMES, type AspectKind, type BodyId } from './lexicon.ts';

const CLASSICAL: readonly BodyId[] = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn'];

const ASPECTS: readonly { angle: number; kind: AspectKind }[] = [
  { angle: 0, kind: 'conjunction' },
  { angle: 60, kind: 'sextile' },
  { angle: 300, kind: 'sextile' },
  { angle: 90, kind: 'quadrature' },
  { angle: 270, kind: 'quadrature' },
  { angle: 120, kind: 'trine' },
  { angle: 240, kind: 'trine' },
  { angle: 180, kind: 'opposition' },
];

export interface BirthPlace {
  label: string;
  latitude: number;
  longitude: number;
  timezone: string;
}

export interface NatalPoint {
  body: BodyId;
  lon: number;
  signIndex: number;
}

export interface NatalChart {
  placeLabel: string;
  timeKnown: boolean;
  bodies: NatalPoint[];
}

export interface NatalHit {
  time: Date;
  natal: BodyId;
  kind: AspectKind;
}

interface GeoRow {
  name?: string;
  country?: string;
  admin1?: string;
  latitude?: number;
  longitude?: number;
  timezone?: string;
}

export function zonedWallToUtc(
  zone: string,
  year: number,
  month: number,
  day: number,
  hour = 0,
  minute = 0,
  second = 0,
): Date {
  const wall = Date.UTC(year, month - 1, day, hour, minute, second);
  let utc = wall;
  for (let hop = 0; hop < 4; hop += 1) {
    const next = wall - zoneOffsetMs(zone, new Date(utc));
    if (next === utc) return new Date(next);
    utc = next;
  }
  return new Date(utc);
}

function zoneOffsetMs(zone: string, instant: Date): number {
  const fmt = new Intl.DateTimeFormat('en-US', {
    timeZone: zone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  });
  const map: Record<string, string> = {};
  for (const part of fmt.formatToParts(instant)) {
    if (part.type !== 'literal') map[part.type] = part.value;
  }
  let year = Number(map.year);
  let month = Number(map.month);
  let day = Number(map.day);
  let hour = Number(map.hour);
  if (hour === 24) {
    hour = 0;
    const next = new Date(Date.UTC(year, month - 1, day + 1));
    year = next.getUTCFullYear();
    month = next.getUTCMonth() + 1;
    day = next.getUTCDate();
  }
  const asUtc = Date.UTC(year, month - 1, day, hour, Number(map.minute), Number(map.second));
  return asUtc - instant.getTime();
}

export function birthInstant(date: string, time: string, zone: string): Date {
  const day = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!day) throw new Error('дата рождения не читается');
  const clock = time === '' ? null : /^(\d{2}):(\d{2})$/.exec(time);
  if (time !== '' && !clock) throw new Error('время рождения не читается');
  const hour = clock ? Number(clock[1]) : 12;
  const minute = clock ? Number(clock[2]) : 0;
  return zonedWallToUtc(zone, Number(day[1]), Number(day[2]), Number(day[3]), hour, minute, 0);
}

export function natalChart(instant: Date, placeLabel: string, timeKnown: boolean): NatalChart {
  const bodies = CLASSICAL.map((body) => {
    const lon = eclipticOf(body, instant).lon;
    return { body, lon, signIndex: signIndex(lon) };
  });
  return { placeLabel, timeKnown, bodies };
}

export function moonToNatal(sky: WeekSky, natal: NatalChart): NatalHit[] {
  const hits: NatalHit[] = [];
  for (const point of natal.bodies) {
    for (const aspect of ASPECTS) {
      const fn = (time: Astronomy.AstroTime) =>
        foldLongitude(eclipticOf('Moon', time).lon - point.lon - aspect.angle);
      for (const root of rootsInInterval(sky.start, sky.end, fn)) {
        hits.push({ time: root.time, natal: point.body, kind: aspect.kind });
      }
    }
  }
  hits.sort((a, b) => a.time.getTime() - b.time.getTime());
  const kept: NatalHit[] = [];
  for (const hit of hits) {
    const duplicate = kept.some(
      (prev) =>
        prev.natal === hit.natal &&
        prev.kind === hit.kind &&
        Math.abs(prev.time.getTime() - hit.time.getTime()) < 2 * 60 * 1000,
    );
    if (!duplicate) kept.push(hit);
  }
  return kept;
}

export function signName(index: number): string {
  return SIGN_NAMES[index] ?? '';
}

export async function findPlaces(query: string, fetchImpl: typeof fetch = fetch): Promise<BirthPlace[]> {
  const name = query.trim();
  if (name.length < 2) return [];
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(name)}&count=5&language=ru&format=json`;
  const response = await fetchImpl(url);
  if (!response.ok) throw new Error('место рождения сейчас не ищется');
  const payload = (await response.json()) as { results?: GeoRow[] };
  const rows = payload.results ?? [];
  const places: BirthPlace[] = [];
  for (const row of rows) {
    if (typeof row.name !== 'string' || !row.name) continue;
    if (typeof row.latitude !== 'number' || typeof row.longitude !== 'number') continue;
    if (typeof row.timezone !== 'string' || !row.timezone) continue;
    const region = [row.admin1, row.country].filter((part) => part && part !== row.name);
    places.push({
      label: [row.name, ...region].join(', '),
      latitude: row.latitude,
      longitude: row.longitude,
      timezone: row.timezone,
    });
  }
  return places;
}
