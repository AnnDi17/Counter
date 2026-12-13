import assert from 'node:assert/strict';
import { test } from 'node:test';
import { addWeeks, mondayFromKey, mondayKey, weekContaining } from '../src/clock.ts';

function moscowParts(date: Date): Record<string, string> {
  const fmt = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Europe/Moscow',
    weekday: 'long',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  });
  const map: Record<string, string> = {};
  for (const part of fmt.formatToParts(date)) {
    if (part.type !== 'literal') map[part.type] = part.value;
  }
  return map;
}

test('граница недели в Europe/Moscow', () => {
  const instant = new Date('2026-12-10T00:00:00Z');
  const { start, end } = weekContaining(instant);
  const startParts = moscowParts(start);
  const endParts = moscowParts(end);
  assert.equal(startParts.weekday, 'Monday');
  assert.equal(Number(startParts.hour), 0);
  assert.equal(Number(startParts.minute), 0);
  assert.equal(endParts.weekday, 'Monday');
  assert.equal(Number(endParts.hour), 0);
  assert.ok(start.getTime() <= instant.getTime());
  assert.ok(instant.getTime() < end.getTime());
  const startDay = Date.UTC(Number(startParts.year), Number(startParts.month) - 1, Number(startParts.day));
  const endDay = Date.UTC(Number(endParts.year), Number(endParts.month) - 1, Number(endParts.day));
  assert.equal(endDay - startDay, 7 * 24 * 60 * 60 * 1000);
  assert.equal(addWeeks(start, 1).getTime(), end.getTime());
  assert.equal(mondayKey(start), '2026-12-07');
  assert.equal(mondayFromKey('2026-12-07')?.getTime(), start.getTime());
  assert.equal(mondayFromKey('2026-12-10'), null);
  assert.equal(mondayFromKey('2026-02-31'), null);
  assert.equal(mondayFromKey('неделя'), null);
});
