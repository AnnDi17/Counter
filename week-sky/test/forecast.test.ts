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
  assert.match(saturn, /Луна и Сатурн в квадратуре/);
  assert.match(saturn, /действие в одну сторону не складывается/);
  assert.match(saturn, /дело идёт медленнее и тяжелее/);
  assert.match(saturn, /Луна ведёт сами дни/);
  assert.match(saturn, /Сатурн тормозит/);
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
  assert.match(outers, /Уран и Плутон сходятся в одном градусе/);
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
  assert.match(bodily, /как одно тело/);
});

test('неделя 7–13 декабря 2026 читается как качество сезона, без личной судьбы', () => {
  const { start, end } = weekContaining(new Date('2026-12-10T00:00:00.000Z'));
  const reading = composeForecast(computeWeek(start, end));
  assert.equal(reading.days.length, 7);
  assert.match(reading.range, /декабр/);
  const lead = reading.lead.join('\n');
  assert.match(reading.lead[0], /^Вывод\. До новолуния в среду время закрывать начатое/);
  assert.match(reading.lead[0], /С новолуния новое получает ход/);
  assert.match(reading.lead[0], /Солнце в Стрельце держит неделю деятельной/);
  assert.match(lead, /Новолуние открывает ход новому/);
  assert.equal(lead.includes('воздух'), false);
  assert.equal(lead.includes('погод'), false);
  assert.equal(lead.includes('дни пустеют'), false);
  assert.equal(lead.includes('дни растут'), false);
  assert.match(lead, /Стрельце/);
  assert.match(lead, /двойной/);
  assert.equal(lead.includes('срок'), false);
  assert.equal(lead.includes('полнее'), false);
  assert.equal(lead.includes('тепло, холод, влага и сухость'), false);
  assert.match(lead, /До новолуния/);
  assert.match(lead, /не складывается/);
  assert.equal(/\d{2}:\d{2}/.test(lead), false);
  assert.match(reading.days[0].label, /понедельник/);
  assert.match(reading.days[0].lines[0], /Утром Луна /);
  const blob = [reading.range, ...reading.lead, ...reading.days.flatMap((day) => [day.label, ...day.lines])]
    .join('\n')
    .toLowerCase();
  for (const word of FORBIDDEN) {
    assert.equal(blob.includes(word), false, word);
  }
  for (const body of ['уран', 'нептун', 'плутон']) {
    assert.equal(blob.includes(body), false, body);
  }
  assert.equal(blob.includes('точный миг'), true);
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
  assert.match(reading.lead[0], /начатое|новое получает ход|неделю деятельной/);
  assert.equal(reading.lead[0].includes('воздух'), false);
  assert.equal(reading.lead.join('\n').includes('срок'), false);
  assert.match(reading.days[3].lines.join('\n'), /Точного схождения нет/);
  assert.match(reading.days[3].lines[0], /Утром Луна /);
});
