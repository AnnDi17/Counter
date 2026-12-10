/** Одна угловая секунда в градусах. */
export const ARCSECOND_DEG = 1 / 3600;

/**
 * Свёртка разности в (-180, 180], как внутренняя LongitudeOffset библиотеки,
 * которая не экспортирована: пока offset <= -180, прибавлять 360; пока offset > 180, вычитать 360.
 */
export function foldLongitude(diff: number): number {
  if (!Number.isFinite(diff)) {
    throw new Error('нечисловая разность долгот');
  }
  let offset = diff;
  let steps = 0;
  while (offset <= -180) {
    offset += 360;
    steps += 1;
    if (steps > 8) throw new Error('разность долгот не сворачивается');
  }
  while (offset > 180) {
    offset -= 360;
    steps += 1;
    if (steps > 16) throw new Error('разность долгот не сворачивается');
  }
  return offset;
}
