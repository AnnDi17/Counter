import * as Astronomy from 'astronomy-engine';
import {
  ASPECT_NAME,
  BODY_ORDER,
  STATION_BODIES,
  aspectCaption,
  type AspectKind,
  type BodyId,
} from './lexicon.ts';
import { ARCSECOND_DEG, foldLongitude } from './fold.ts';
import { degreeInSign, eclipticOf, minuteDelta, signIndex } from './place.ts';
import { mergeByKey, rootsInInterval, sampleTimes, type RootHit } from './search.ts';

export interface PositionRow {
  body: BodyId;
  lon: number;
  lat: number;
  signIndex: number;
  degree: number;
  direction: 'direct' | 'retrograde';
}

export interface IngressEvent {
  time: Date;
  body: BodyId;
  signIndex: number;
  boundary: number;
  direction: 'direct' | 'retrograde';
}

export interface AngleEvent {
  time: Date;
  body1: BodyId;
  body2: BodyId;
  target: number;
  kind: AspectKind;
  name: string;
  caption: string;
  distance: number;
}

export interface PhaseEvent {
  time: Date;
  quarter: 0 | 1 | 2 | 3;
  angle: 0 | 90 | 180 | 270;
}

export interface StationEvent {
  time: Date;
  body: BodyId;
  speed: 'falls' | 'grows';
}

export interface WeekSky {
  start: Date;
  end: Date;
  positions: PositionRow[];
  ingresses: IngressEvent[];
  angles: AngleEvent[];
  phases: PhaseEvent[];
  stations: StationEvent[];
}

const TARGETS: readonly { angle: number; kind: AspectKind }[] = [
  { angle: 0, kind: 'conjunction' },
  { angle: 60, kind: 'sextile' },
  { angle: 300, kind: 'sextile' },
  { angle: 90, kind: 'quadrature' },
  { angle: 270, kind: 'quadrature' },
  { angle: 120, kind: 'trine' },
  { angle: 240, kind: 'trine' },
  { angle: 180, kind: 'opposition' },
];

const PHASE_ANGLES = [0, 90, 180, 270] as const;

function directionOf(body: BodyId, date: Date): 'direct' | 'retrograde' {
  if (body === 'Sun' || body === 'Moon') return 'direct';
  const delta = minuteDelta(body, Astronomy.MakeTime(date));
  return delta < 0 ? 'retrograde' : 'direct';
}

function positionsAt(date: Date): PositionRow[] {
  return BODY_ORDER.map((body) => {
    const point = eclipticOf(body, date);
    return {
      body,
      lon: point.lon,
      lat: point.lat,
      signIndex: signIndex(point.lon),
      degree: degreeInSign(point.lon),
      direction: directionOf(body, date),
    };
  });
}

function ingressesIn(start: Date, end: Date): IngressEvent[] {
  const found: IngressEvent[] = [];
  for (const body of BODY_ORDER) {
    for (let boundaryIndex = 0; boundaryIndex < 12; boundaryIndex += 1) {
      const boundary = boundaryIndex * 30;
      const fn = (time: Astronomy.AstroTime) => foldLongitude(eclipticOf(body, time).lon - boundary);
      for (const hit of rootsInInterval(start, end, fn)) {
        const sign = hit.sense === 'descending' ? (boundaryIndex + 11) % 12 : boundaryIndex;
        const retrograde = hit.sense === 'descending' && body !== 'Sun' && body !== 'Moon';
        found.push({
          time: hit.time,
          body,
          signIndex: sign,
          boundary,
          direction: retrograde ? 'retrograde' : 'direct',
        });
      }
    }
  }
  return mergeByKey(found, (event) => `${event.body}:${event.boundary}:${event.direction}`);
}

function anglesIn(start: Date, end: Date): AngleEvent[] {
  const times = sampleTimes(start, end);
  const found: AngleEvent[] = [];
  for (let i = 0; i < BODY_ORDER.length; i += 1) {
    for (let j = i + 1; j < BODY_ORDER.length; j += 1) {
      const body1 = BODY_ORDER[i];
      const body2 = BODY_ORDER[j];
      const separations = times.map((time) => Astronomy.PairLongitude(Astronomy.Body[body1], Astronomy.Body[body2], time));
      for (const target of TARGETS) {
        const values = separations.map((separation) => foldLongitude(separation - target.angle));
        const fn = (time: Astronomy.AstroTime) =>
          foldLongitude(Astronomy.PairLongitude(Astronomy.Body[body1], Astronomy.Body[body2], time) - target.angle);
        for (const hit of rootsInInterval(start, end, fn, { times, values })) {
          const point1 = eclipticOf(body1, hit.time);
          const point2 = eclipticOf(body2, hit.time);
          const separation = Astronomy.PairLongitude(Astronomy.Body[body1], Astronomy.Body[body2], hit.time);
          found.push({
            time: hit.time,
            body1,
            body2,
            target: target.angle,
            kind: target.kind,
            name: ASPECT_NAME[target.kind],
            caption: aspectCaption(target.kind, point1.lat, point2.lat),
            distance: Math.abs(foldLongitude(separation - target.angle)),
          });
        }
      }
    }
  }
  return mergeByKey(found, (event) => `${event.body1}:${event.body2}:${event.target}`);
}

function phasesIn(start: Date, end: Date): PhaseEvent[] {
  const found: PhaseEvent[] = [];
  const startPhase = Astronomy.MoonPhase(start);
  for (const angle of PHASE_ANGLES) {
    if (Math.abs(foldLongitude(startPhase - angle)) < ARCSECOND_DEG) {
      found.push({ time: new Date(start.getTime()), quarter: (angle / 90) as PhaseEvent['quarter'], angle });
    }
  }
  let quarter = Astronomy.SearchMoonQuarter(start);
  let hops = 0;
  while (quarter.time.date.getTime() < end.getTime()) {
    hops += 1;
    if (hops > 8) throw new Error('слишком много фаз Луны');
    const when = quarter.time.date.getTime();
    if (when >= start.getTime()) {
      const angle = (quarter.quarter * 90) as PhaseEvent['angle'];
      const remainder = Math.abs(foldLongitude(Astronomy.MoonPhase(quarter.time) - angle));
      if (remainder < ARCSECOND_DEG && quarter.quarter >= 0 && quarter.quarter <= 3) {
        found.push({
          time: new Date(when),
          quarter: quarter.quarter as PhaseEvent['quarter'],
          angle,
        });
      }
    }
    const previous = when;
    quarter = Astronomy.NextMoonQuarter(quarter);
    if (quarter.time.date.getTime() <= previous) {
      throw new Error('фаза Луны не сдвигается');
    }
  }
  return mergeByKey(found, (event) => String(event.quarter));
}

function stationsIn(start: Date, end: Date): StationEvent[] {
  const found: StationEvent[] = [];
  for (const body of STATION_BODIES) {
    const fn = (time: Astronomy.AstroTime) => minuteDelta(body, time);
    for (const hit of rootsInInterval(start, end, fn)) {
      found.push({
        time: hit.time,
        body,
        speed: stationSpeed(hit),
      });
    }
  }
  return mergeByKey(found, (event) => `${event.body}:${event.speed}`);
}

function stationSpeed(hit: RootHit): 'falls' | 'grows' {
  return hit.sense === 'descending' ? 'falls' : 'grows';
}

export function computeWeek(start: Date, end: Date): WeekSky {
  return {
    start,
    end,
    positions: positionsAt(start),
    ingresses: ingressesIn(start, end),
    angles: anglesIn(start, end),
    phases: phasesIn(start, end),
    stations: stationsIn(start, end),
  };
}
