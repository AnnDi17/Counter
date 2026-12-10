import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BODILY, bodilyApplicationLabel } from '../src/lexicon.ts';

test('соединение: подпись телесного приложения только при широтах одного знака', () => {
  assert.equal(bodilyApplicationLabel(1.2, -0.4), null);
  assert.equal(bodilyApplicationLabel(-1, 2), null);
  assert.equal(bodilyApplicationLabel(0, 1), null);
  assert.equal(bodilyApplicationLabel(-2, 0), null);
  assert.equal(bodilyApplicationLabel(0.3, 1.5), BODILY);
  assert.equal(bodilyApplicationLabel(-0.2, -1.1), BODILY);
  assert.equal(bodilyApplicationLabel(1 / 60, 2), null);
  assert.equal(bodilyApplicationLabel(-1 / 60, -2), null);
  assert.equal(bodilyApplicationLabel(-0.0000593, -4.2539), null);
  assert.equal(bodilyApplicationLabel(0.00005209083904366916, 2.1421), null);
});
