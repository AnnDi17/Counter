import assert from 'node:assert/strict';
import { test } from 'node:test';
import { weekContaining } from '../src/clock.ts';
import { computeWeek, type AngleEvent } from '../src/events.ts';
import { angleSentence, composeForecast } from '../src/forecast.ts';
import { BODILY, EQUALITY } from '../src/lexicon.ts';

const FORBIDDEN = ['любовь', 'деньги', 'карьера', 'брак', 'здоровье', 'смерть'];

function angle(partial: Pick<AngleEvent, 'body1' | 'body2' | 'kind' | 'name' | 'caption'>): AngleEvent {
  return {
    time: new Date('2026-12-09T11:32:00Z'),
    target: partial.kind === 'conjunction' ? 0 : 90,
    distance: 0,
    ...partial,
  };
}

test('фраза угла собирается из природы планет и не даёт природы Урану', () => {
  const saturn = angleSentence(
    angle({
      body1: 'Moon',
      body2: 'Saturn',
      kind: 'quadrature',
      name: 'квадратура',
      caption: 'негармоничный, Птолемей I.13',
    }),
    '14:32',
  );
  assert.match(saturn, /Луна и Сатурн: ход упирается и замедляется/);
  assert.match(saturn, /Точный миг в 14:32/);

  const outers = angleSentence(
    angle({
      body1: 'Uranus',
      body2: 'Pluto',
      kind: 'conjunction',
      name: 'соединение',
      caption: EQUALITY,
    }),
    '03:05',
  );
  assert.match(outers, /Уран и Плутон в соединении/);
  assert.equal(outers.includes('одно тело'), false);
  assert.equal(/греет|холодит|увлажняет|вредонос/.test(outers), false);

  const bodily = angleSentence(
    angle({
      body1: 'Venus',
      body2: 'Mars',
      kind: 'conjunction',
      name: 'соединение',
      caption: BODILY,
    }),
    '08:00',
  );
  assert.match(bodily, /договориться можно, но через давление/);
});

test('неделя 7–13 декабря 2026 читается как качество сезона, без личной судьбы', () => {
  const { start, end } = weekContaining(new Date('2026-12-10T00:00:00.000Z'));
  const reading = composeForecast(computeWeek(start, end));
  assert.equal(reading.days.length, 7);
  assert.match(reading.range, /декабр/);
  const lead = reading.lead.join('\n');
  assert.match(reading.lead[0], /^Вывод\. До новолуния в среду время закрывать начатое/);
  assert.match(reading.lead[0], /С новолуния новое получает ход/);
  assert.match(reading.lead[0], /Неделя не держит одного курса/);
  assert.match(reading.lead[0], /В пятницу то, что долго стояло/);
  assert.match(reading.lead[0], /В воскресенье размах останавливается/);
  assert.equal(lead.includes('воздух'), false);
  assert.equal(lead.includes('погод'), false);
  assert.equal(lead.includes('дни пустеют'), false);
  assert.equal(lead.includes('дни растут'), false);
  assert.equal(lead.includes('знаки'), false);
  assert.equal(lead.includes('срок'), false);
  assert.equal(lead.includes('полнее'), false);
  assert.match(lead, /До новолуния/);
  assert.equal(/\d{2}:\d{2}/.test(lead), false);
  assert.match(reading.days[0].label, /понедельник/);
  assert.match(reading.days[0].lines.join('\n'), /расширить не выходит/);
  assert.ok(reading.days.every((day) => day.lines.length <= 3));
  const blob = [reading.range, ...reading.lead, ...reading.days.flatMap((day) => [day.label, ...day.lines])]
    .join('\n')
    .toLowerCase();
  for (const word of FORBIDDEN) {
    assert.equal(blob.includes(word), false, word);
  }
  for (const body of ['уран', 'нептун', 'плутон']) {
    assert.equal(blob.includes(body), false, body);
  }
  assert.equal(blob.includes('точный миг'), false);
  assert.equal(blob.includes('знаки одного рода'), false);
  assert.equal(blob.includes('знаки разного рода'), false);
});

test('день без точных событий говорит об этом', () => {
  const { start, end } = weekContaining(new Date('2026-12-10T00:00:00.000Z'));
  const sky = computeWeek(start, end);
  sky.ingresses = [];
  sky.angles = [];
  sky.phases = [];
  sky.stations = [];
  const reading = composeForecast(sky);
  assert.match(reading.lead[0], /^Вывод\./);
  assert.match(reading.lead[0], /начатое|новое получает ход|не держит одного курса/);
  assert.equal(reading.lead[0].includes('воздух'), false);
  assert.equal(reading.lead.join('\n').includes('срок'), false);
  assert.match(reading.days[3].lines.join('\n'), /Луна /);
  assert.equal(reading.days[3].lines.join('\n').includes('Точного схождения'), false);
});
