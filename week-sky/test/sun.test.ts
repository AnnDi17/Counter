import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as Astronomy from 'astronomy-engine';
import { SIGN_NAMES } from '../src/lexicon.ts';
import { degreeInSign, eclipticOf, signIndex } from '../src/place.ts';

const MOMENT = new Date('2026-12-10T00:00:00.000Z');
const SUN_ELON = 257.92608941790104;

test('долгота Солнца на зафиксированный момент', () => {
  const fromLibrary = Astronomy.SunPosition(MOMENT).elon;
  const fromPlace = eclipticOf('Sun', MOMENT).lon;
  assert.ok(Math.abs(fromLibrary - SUN_ELON) <= 1e-9);
  assert.ok(Math.abs(fromPlace - SUN_ELON) <= 1e-9);
});

test('знак долготы Солнца — Стрелец, градус в знаке сходится арифметикой', () => {
  const longitude = eclipticOf('Sun', MOMENT).lon;
  const index = signIndex(longitude);
  const within = degreeInSign(longitude);
  const span = 30;
  const sagittariusIndex = 240 / span;
  assert.equal(sagittariusIndex, 8);
  assert.equal(index, sagittariusIndex);
  assert.equal(SIGN_NAMES[index], 'Стрелец');
  const bySubtraction = SUN_ELON - 240;
  assert.ok(Math.abs(bySubtraction - 17.92608941790104) <= 1e-12);
  assert.ok(Math.abs(within - (longitude - index * span)) <= 1e-12);
  assert.ok(Math.abs(within - bySubtraction) <= 1e-9);
});
