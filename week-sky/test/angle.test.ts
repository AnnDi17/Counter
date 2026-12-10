import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as Astronomy from 'astronomy-engine';
import { weekContaining } from '../src/clock.ts';
import { computeWeek } from '../src/events.ts';
import { ARCSECOND_DEG, foldLongitude } from '../src/fold.ts';
import { eclipticOf } from '../src/place.ts';

test('точный угол недели 2026-12-10 даёт остаток меньше 1 угловой секунды', () => {
  const instant = new Date('2026-12-10T00:00:00Z');
  const { start, end } = weekContaining(instant);
  const sky = computeWeek(start, end);
  if (sky.angles.length > 0) {
    for (const event of sky.angles) {
      assert.ok(event.time.getTime() >= start.getTime() && event.time.getTime() < end.getTime());
      const separation = Astronomy.PairLongitude(Astronomy.Body[event.body1], Astronomy.Body[event.body2], event.time);
      const remainder = Math.abs(foldLongitude(separation - event.target));
      assert.ok(remainder < ARCSECOND_DEG, `${event.name} ${event.body1} ${event.body2} ${remainder}`);
    }
    return;
  }
  assert.ok(
    sky.phases.length > 0 || sky.ingresses.length > 0,
    'точных углов нет, и нет фазы Луны или входа в знак, чтобы проверить остаток',
  );
  if (sky.phases.length > 0) {
    const phase = sky.phases[0];
    const remainder = Math.abs(foldLongitude(Astronomy.MoonPhase(phase.time) - phase.angle));
    assert.ok(remainder < ARCSECOND_DEG, `фаза ${phase.quarter} ${remainder}`);
    return;
  }
  const ingress = sky.ingresses[0];
  const longitude = eclipticOf(ingress.body, ingress.time).lon;
  const remainder = Math.abs(foldLongitude(longitude - ingress.boundary));
  assert.ok(remainder < ARCSECOND_DEG, `вход ${ingress.body} ${remainder}`);
});
