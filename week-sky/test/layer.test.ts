import assert from 'node:assert/strict';
import { test } from 'node:test';
import { signLayer, touchesSign, weekBodiesInSign } from '../src/layer.ts';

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

test('тело, вошедшее в знак на неделе, попадает в слой, вход в другой знак не попадает', () => {
  const ids = weekBodiesInSign(
    [{ id: 'stay', signIndex: 2 }],
    [
      { id: 'enter', signIndex: 2 },
      { id: 'elsewhere', signIndex: 4 },
    ],
    2,
    ['stay', 'enter', 'elsewhere'],
  );
  assert.deepEqual(ids, ['stay', 'enter']);
  assert.equal(touchesSign([2, 6], 2), true);
  assert.equal(touchesSign([1, 5], 2), false);
});
