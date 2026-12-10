import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { AstroTime } from 'astronomy-engine';
import { rootsInInterval } from '../src/search.ts';

test('синтетический корень: восходящий и нисходящий нули найдены', () => {
  const origin = Date.UTC(2026, 0, 1);
  const fn = (time: AstroTime) => Math.sin((Math.PI * (time.date.getTime() - origin)) / 86400000);
  const start = new Date(origin - 6 * 60 * 60 * 1000);
  const end = new Date(origin + 36 * 60 * 60 * 1000);
  const roots = rootsInInterval(start, end, fn);
  const near = (ms: number) => roots.some((hit) => Math.abs(hit.time.getTime() - ms) < 2000);
  const ascending = roots.find((hit) => Math.abs(hit.time.getTime() - origin) < 2000);
  const descending = roots.find((hit) => Math.abs(hit.time.getTime() - (origin + 86400000)) < 2000);
  assert.ok(near(origin));
  assert.ok(near(origin + 86400000));
  assert.equal(ascending?.sense, 'ascending');
  assert.equal(descending?.sense, 'descending');
});
