import * as Astronomy from 'astronomy-engine';
import type { BodyId } from './lexicon.ts';
import { foldLongitude } from './fold.ts';

export interface EclipticPoint {
  lon: number;
  lat: number;
}

export function eclipticOf(body: BodyId, date: Date | Astronomy.AstroTime): EclipticPoint {
  if (body === 'Sun') {
    const sun = Astronomy.SunPosition(date);
    return { lon: sun.elon, lat: sun.elat };
  }
  if (body === 'Moon') {
    const moon = Astronomy.EclipticGeoMoon(date);
    return { lon: moon.lon, lat: moon.lat };
  }
  // Флаг аберрации false, как в теле PairLongitude.
  const ecliptic = Astronomy.Ecliptic(Astronomy.GeoVector(Astronomy.Body[body], date, false));
  return { lon: ecliptic.elon, lat: ecliptic.elat };
}

export function normalizeLongitude(longitude: number): number {
  const wrapped = longitude % 360;
  return wrapped < 0 ? wrapped + 360 : wrapped;
}

export function signIndex(longitude: number): number {
  return Math.floor(normalizeLongitude(longitude) / 30) % 12;
}

export function degreeInSign(longitude: number): number {
  const normalized = normalizeLongitude(longitude);
  const index = Math.floor(normalized / 30);
  return normalized - index * 30;
}

export function minuteDelta(body: BodyId, time: Astronomy.AstroTime): number {
  const later = time.AddDays(1 / 1440);
  // Та же свёртка, иначе переход долготы через 0° выглядит как попятное движение.
  return foldLongitude(eclipticOf(body, later).lon - eclipticOf(body, time).lon);
}
