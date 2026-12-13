import assert from 'node:assert/strict';
import { test } from 'node:test';
import { birthInstant, findPlaces, moonToNatal, natalChart } from '../src/birth.ts';
import { weekContaining } from '../src/clock.ts';
import { computeWeek } from '../src/events.ts';
import { composeForecast } from '../src/forecast.ts';

test('полдень 1 июля 2000 в Москве: Солнце в Раке', () => {
  const instant = birthInstant('2000-07-01', '12:00', 'Europe/Moscow');
  const natal = natalChart(instant, 'Москва, Россия', true);
  const sun = natal.bodies.find((point) => point.body === 'Sun');
  assert.equal(sun?.signIndex, 3);
});

test('поиск места читает город и пояс', async () => {
  const fetchImpl = async () =>
    new Response(
      JSON.stringify({
        results: [
          { name: 'Москва', country: 'Россия', latitude: 55.75, longitude: 37.62, timezone: 'Europe/Moscow' },
        ],
      }),
    );
  const places = await findPlaces('Москва', fetchImpl as typeof fetch);
  assert.equal(places.length, 1);
  assert.equal(places[0].timezone, 'Europe/Moscow');
  assert.equal(places[0].label, 'Москва, Россия');
});

test('неделя к карте называет Солнце и место рождения', () => {
  const { start, end } = weekContaining(new Date('2026-12-10T00:00:00.000Z'));
  const sky = computeWeek(start, end);
  const natal = natalChart(birthInstant('1990-03-21', '08:30', 'Europe/Moscow'), 'Москва, Россия', true);
  const reading = composeForecast(sky, natal);
  assert.match(reading.lead[0], /^Вывод\. Для Москва, Россия/);
  assert.match(reading.lead[0], /Ваше Солнце в Овне/);
  assert.equal(reading.lead[0].includes('любов'), false);
  for (const hit of moonToNatal(sky, natal)) {
    assert.equal(hit.time.getTime() >= start.getTime() && hit.time.getTime() < end.getTime(), true);
  }
  assert.equal(reading.days.length, 7);
});
