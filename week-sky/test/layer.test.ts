import assert from 'node:assert/strict';
import { test } from 'node:test';
import { weekContaining } from '../src/clock.ts';
import { computeWeek } from '../src/events.ts';
import { signLayer, touchesSign } from '../src/layer.ts';

test('слой знака: тело в знаке и тело через один знак', () => {
  const layer = signLayer(
    [
      { id: 'in', signIndex: 0 },
      { id: 'one', signIndex: 1 },
      { id: 'one-other-way', signIndex: 11 },
      { id: 'five', signIndex: 5 },
      { id: 'two', signIndex: 2 },
      { id: 'ten', signIndex: 10 },
      { id: 'three', signIndex: 3 },
      { id: 'nine', signIndex: 9 },
      { id: 'four', signIndex: 4 },
      { id: 'eight', signIndex: 8 },
      { id: 'six', signIndex: 6 },
    ],
    0,
  );
  const aspectIds = [...layer.sextile, ...layer.quadrature, ...layer.trine, ...layer.opposition];
  assert.ok(layer.inSign.includes('in'));
  assert.equal(layer.inSign.includes('one'), false);
  assert.equal(aspectIds.includes('one'), false);
  assert.equal(layer.inSign.includes('one-other-way'), false);
  assert.equal(aspectIds.includes('one-other-way'), false);
  assert.equal(layer.inSign.includes('five'), false);
  assert.equal(aspectIds.includes('five'), false);
  assert.ok(layer.sextile.includes('two'));
  assert.ok(layer.sextile.includes('ten'));
  assert.equal(layer.inSign.includes('two'), false);
  assert.ok(layer.quadrature.includes('three'));
  assert.ok(layer.quadrature.includes('nine'));
  assert.ok(layer.trine.includes('four'));
  assert.ok(layer.trine.includes('eight'));
  assert.equal(layer.sextile.includes('four'), false);
  assert.ok(layer.opposition.includes('six'));
});

test('луна недели 7–14 декабря 2026 не стоит сразу в знаке и в аспекте', () => {
  const { start, end } = weekContaining(new Date('2026-12-10T00:00:00Z'));
  const sky = computeWeek(start, end);
  const placed = sky.positions.map((row) => ({ id: row.body, signIndex: row.signIndex }));
  const moon = placed.find((body) => body.id === 'Moon');
  assert.equal(moon?.signIndex, 7);
  for (let selected = 0; selected < 12; selected += 1) {
    const layer = signLayer(placed, selected);
    const aspects = new Set([...layer.sextile, ...layer.quadrature, ...layer.trine, ...layer.opposition]);
    for (const id of layer.inSign) {
      assert.equal(aspects.has(id), false, `${id} в знаке ${selected}`);
    }
  }
  const capricorn = signLayer(placed, 9);
  const aquarius = signLayer(placed, 10);
  assert.equal(capricorn.inSign.includes('Moon'), false);
  assert.ok(capricorn.sextile.includes('Moon'));
  assert.equal(aquarius.inSign.includes('Moon'), false);
  assert.ok(aquarius.quadrature.includes('Moon'));
  assert.equal(touchesSign([9], 9), true);
  assert.equal(touchesSign([7], 9), false);
});
