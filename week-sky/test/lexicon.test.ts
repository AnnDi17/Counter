import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { BODIES, SIGNS, screenStrings } from '../src/lexicon.ts';

function sourceText(): string {
  const dir = path.join(import.meta.dirname, '../src');
  return fs
    .readdirSync(dir)
    .filter((name) => name.endsWith('.ts') || name.endsWith('.css'))
    .map((name) => fs.readFileSync(path.join(dir, name), 'utf8'))
    .join('\n');
}

test('в лексиконе нет природы Урана, Нептуна и Плутона и нет слов любовь, деньги, карьера', () => {
  for (const id of ['Uranus', 'Neptune', 'Pluto'] as const) {
    assert.deepEqual([...BODIES[id].phrases], []);
    assert.equal(
      SIGNS.some((sign) => sign.domicileBody === id),
      false,
    );
  }
  const blob = `${screenStrings().join('\n')}\n${sourceText()}`.toLowerCase();
  for (const word of ['любовь', 'деньги', 'карьера']) {
    assert.equal(blob.includes(word), false, word);
  }
});
