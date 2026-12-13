import * as Astronomy from 'astronomy-engine';
import { moonToNatal, type NatalChart, type NatalHit } from './birth.ts';
import { addMoscowDays, formatMoscowClock, moscowParts } from './clock.ts';
import type { AngleEvent, PhaseEvent, StationEvent, WeekSky } from './events.ts';
import { eclipticOf, signIndex } from './place.ts';
import {
  BODIES,
  NATURE_CLAUSE,
  PHASE_GENITIVE,
  PHASE_SENSE,
  SIGN_IN,
  SIGN_INTO,
  type AspectKind,
  type BodyId,
} from './lexicon.ts';

export interface DayReading {
  label: string;
  lines: string[];
}

export interface WeekReading {
  range: string;
  lead: string[];
  days: DayReading[];
}

const WEEKDAY_RU: Record<string, string> = {
  Monday: 'понедельник',
  Tuesday: 'вторник',
  Wednesday: 'среда',
  Thursday: 'четверг',
  Friday: 'пятница',
  Saturday: 'суббота',
  Sunday: 'воскресенье',
};

const dayMonth = new Intl.DateTimeFormat('ru-RU', {
  timeZone: 'Europe/Moscow',
  day: 'numeric',
  month: 'long',
});

function dayKey(date: Date): string {
  const parts = moscowParts(date);
  return `${parts.year}-${parts.month}-${parts.day}`;
}

function dayMonthLabel(date: Date): string {
  return dayMonth.format(date);
}

const WEEKDAY_IN: Record<string, string> = {
  Monday: 'в понедельник',
  Tuesday: 'во вторник',
  Wednesday: 'в среду',
  Thursday: 'в четверг',
  Friday: 'в пятницу',
  Saturday: 'в субботу',
  Sunday: 'в воскресенье',
};

const ASPECT_IN: Record<AspectKind, string> = {
  conjunction: 'в соединении',
  sextile: 'в секстиле',
  quadrature: 'в квадратуре',
  trine: 'в трине',
  opposition: 'в оппозиции',
};

function cap(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function known(body: BodyId): boolean {
  return NATURE_CLAUSE[body] !== undefined;
}

function hard(kind: AspectKind): boolean {
  return kind === 'quadrature' || kind === 'opposition';
}

function weekdayIn(date: Date): string {
  const label = WEEKDAY_IN[moscowParts(date).weekday];
  if (!label) throw new Error('неизвестный день недели');
  return label;
}

function partOfDay(date: Date): string {
  const hour = moscowParts(date).hour;
  if (hour < 5) return 'Ночью';
  if (hour < 12) return 'Утром';
  if (hour < 17) return 'Днём';
  return 'Вечером';
}

function elementTone(sign: number): string {
  switch (sign % 4) {
    case 0:
      return 'день тянет начинать и торопить, на одном держаться трудно';
    case 1:
      return 'день медленный: сдвигается только то, что уже в руках';
    case 2:
      return 'день на разговоры и связи';
    default:
      return 'день внутренний: важно то, что чувствуется, а не то, что сказано вслух';
  }
}

function ingressTone(sign: number): string {
  switch (sign % 4) {
    case 0:
      return 'день срывается в спешку';
    case 1:
      return 'день становится медленным и конкретным';
    case 2:
      return 'день уходит в разговоры и связи';
    default:
      return 'день уходит внутрь';
  }
}

function contactEffect(other: BodyId, kind: AspectKind): string | null {
  if (!known(other)) return null;
  const clash = hard(kind);
  switch (other) {
    case 'Saturn':
      return clash ? 'ход упирается и замедляется' : 'задержка помогает довести дело, а не сорвать его';
    case 'Mars':
      return clash ? 'день сталкивается и торопит' : 'трение можно пустить в дело, если не спорить';
    case 'Jupiter':
      return clash ? 'расширить не выходит' : 'есть запас, дело идёт легче';
    case 'Venus':
      return clash ? 'договориться не выходит' : 'договориться легче';
    case 'Mercury':
      return clash ? 'разговоры путаются' : 'договорённости легко переписать';
    case 'Sun':
      return clash ? 'дело спорит само с собой' : 'дело выходит на вид';
    case 'Moon':
      return clash ? 'день сбивается с хода' : 'день собирается в один ход';
    default:
      return null;
  }
}

function pairEffect(a: BodyId, b: BodyId, kind: AspectKind): string | null {
  if (!known(a) || !known(b)) return null;
  const luminary = a === 'Moon' || a === 'Sun' ? a : b === 'Moon' || b === 'Sun' ? b : null;
  if (luminary) {
    const other = a === luminary ? b : a;
    if (other === 'Sun' || other === 'Moon') return hard(kind) ? 'два света спорят' : 'день собирается в один ход';
    return contactEffect(other, kind);
  }
  const clash = hard(kind);
  const key = [a, b].sort().join('-');
  if (key === 'Mars-Mercury') {
    return clash ? 'планы и разговоры сталкиваются, с наскока не договориться' : 'разговоры подстёгивают дело';
  }
  if (key === 'Mercury-Saturn') {
    return clash ? 'разговоры упираются в задержку' : 'разговоры идут медленно и по делу';
  }
  if (key === 'Mars-Venus') {
    return clash ? 'согласие и напор мешают друг другу' : 'договориться можно, но через давление';
  }
  if (key === 'Jupiter-Saturn') {
    return clash ? 'запас и задержка тянут в разные стороны' : 'запас есть, но ход медленный';
  }
  if (key === 'Mars-Saturn') {
    return clash ? 'напор упирается в задержку' : 'напор идёт через терпение';
  }
  if (key === 'Jupiter-Mars') {
    return clash ? 'размах срывается в столкновение' : 'размах есть, и он торопит';
  }
  if (key === 'Jupiter-Venus') {
    return clash ? 'согласие и размах не сходятся' : 'и согласие, и запас на одной стороне';
  }
  if (key === 'Mercury-Venus') {
    return clash ? 'слова и согласие расходятся' : 'договориться словами легко';
  }
  if (key === 'Mercury-Jupiter') {
    return clash ? 'разговоры обещают больше, чем выходит' : 'разговоры расширяют дело';
  }
  if (key === 'Saturn-Venus') {
    return clash ? 'согласие даётся тяжело' : 'согласие медленное, но держится';
  }
  return clash
    ? `${BODIES[a].name} и ${BODIES[b].name} мешают друг другу`
    : `${BODIES[a].name} и ${BODIES[b].name} тянут в одну сторону`;
}

export function angleSentence(event: AngleEvent, clock: string | null, when?: string): string {
  const who = `${BODIES[event.body1].name} и ${BODIES[event.body2].name}`;
  const opener = when ? `${cap(when)} ` : '';
  const effect = pairEffect(event.body1, event.body2, event.kind);
  const timed = clock ? ` Точный миг в ${clock}.` : '';
  if (!effect) return `${opener}${who} ${ASPECT_IN[event.kind]}.${timed}`;
  return `${opener}${who}: ${effect}.${timed}`;
}

function stationLife(event: StationEvent): string {
  const forward = event.speed === 'grows';
  switch (event.body) {
    case 'Saturn':
      return forward ? 'то, что долго стояло, начинает двигаться, медленно' : 'то, что еле двигалось, снова встаёт';
    case 'Jupiter':
      return forward ? 'запас снова растёт, делу просторнее' : 'размах останавливается, на этой неделе шире не станет';
    case 'Mercury':
      return forward ? 'разговоры снова идут вперёд' : 'сообщения и договорённости путаются и возвращаются';
    case 'Venus':
      return forward ? 'договориться снова легче' : 'согласие застревает';
    case 'Mars':
      return forward ? 'напор возвращается' : 'напор спадает';
    default:
      return forward ? 'ход снова вперёд' : 'ход снова назад';
  }
}

function phaseBeat(event: PhaseEvent): string {
  const when = partOfDay(event.time);
  switch (event.quarter) {
    case 0:
      return `${when} неделя переключается: с этого часа новое получает ход.`;
    case 1:
      return `${when} начатое упирается и само не дойдёт.`;
    case 2:
      return `${when} то, что шло, видно целиком. Это верх, не старт.`;
    default:
      return `${when} время закрывать начатое, не открывать новое.`;
  }
}

function quarterAt(instant: Date): 0 | 1 | 2 | 3 {
  const origin = new Date(instant.getTime() - 40 * 24 * 60 * 60 * 1000);
  let cursor = Astronomy.SearchMoonQuarter(origin);
  let prev: Astronomy.MoonQuarter | null = null;
  for (let hop = 0; hop < 12; hop += 1) {
    if (cursor.time.date.getTime() > instant.getTime()) break;
    prev = cursor;
    cursor = Astronomy.NextMoonQuarter(cursor);
  }
  if (!prev || prev.quarter < 0 || prev.quarter > 3) throw new Error('четверть Луны не найдена');
  return prev.quarter as 0 | 1 | 2 | 3;
}

function weekCourse(sign: number): string {
  if (sign % 3 === 0) return 'Неделя сама поворачивает.';
  if (sign % 3 === 1) return 'Неделя держит уже взятый курс.';
  return 'Неделя не держит одного курса.';
}

function weekVerdict(sky: WeekSky): string {
  const sun = sky.positions.find((row) => row.body === 'Sun');
  if (!sun) throw new Error('нет Солнца');
  const later = sky.phases.filter((event) => event.time.getTime() > sky.start.getTime());
  const atStart = sky.phases.filter((event) => event.time.getTime() <= sky.start.getTime());
  let moon: string;
  if (later.length === 0 && atStart.length === 0) {
    moon = cap(PHASE_SENSE[quarterAt(sky.start)]);
  } else if (atStart.length > 0 && later.length === 0) {
    moon = `всю неделю ${PHASE_SENSE[atStart[0].quarter]}`;
  } else if (atStart.length > 0) {
    const next = later[0];
    moon = `сначала ${PHASE_SENSE[atStart[0].quarter]}. С ${PHASE_GENITIVE[next.quarter]} ${weekdayIn(next.time)} ${PHASE_SENSE[next.quarter]}`;
  } else {
    const next = later[0];
    moon = `до ${PHASE_GENITIVE[next.quarter]} ${weekdayIn(next.time)} ${PHASE_SENSE[quarterAt(sky.start)]}. С ${PHASE_GENITIVE[next.quarter]} ${PHASE_SENSE[next.quarter]}`;
  }
  const turns = sky.stations
    .filter((event) => event.body === 'Saturn' || event.body === 'Jupiter')
    .sort((a, b) => a.time.getTime() - b.time.getTime())
    .map((event) => `${cap(weekdayIn(event.time))} ${stationLife(event)}.`);
  return [`Вывод. ${cap(moon)}.`, weekCourse(sun.signIndex), ...turns].join(' ');
}

interface Beat {
  time: number;
  weight: number;
  text: string;
}

function nearPhase(sky: WeekSky, time: number): boolean {
  return sky.phases.some((event) => Math.abs(event.time.getTime() - time) < 3 * 60 * 60 * 1000);
}

function aspectWeight(event: AngleEvent): number {
  const moon = event.body1 === 'Moon' || event.body2 === 'Moon';
  const sun = event.body1 === 'Sun' || event.body2 === 'Sun';
  const other = event.body1 === 'Moon' || event.body1 === 'Sun' ? event.body2 : event.body1;
  if (moon || sun) {
    if (other === 'Saturn' || other === 'Mars') return hard(event.kind) ? 80 : 25;
    if (event.kind === 'conjunction') return 70;
    if (hard(event.kind)) return 55;
    return 30;
  }
  if (hard(event.kind) && (event.body1 === 'Mars' || event.body2 === 'Mars' || event.body1 === 'Saturn' || event.body2 === 'Saturn')) {
    return 40;
  }
  return hard(event.kind) ? 35 : 20;
}

function luminaryLabel(event: AngleEvent): string | null {
  if (event.body1 === 'Moon' || event.body2 === 'Moon') return 'Луна';
  if (event.body1 === 'Sun' || event.body2 === 'Sun') return 'Солнце';
  return null;
}

function otherBody(event: AngleEvent, label: string): BodyId {
  if (label === 'Луна') return event.body1 === 'Moon' ? event.body2 : event.body1;
  return event.body1 === 'Sun' ? event.body2 : event.body1;
}

function dayBeats(sky: WeekSky, dayStart: Date): Beat[] {
  const key = dayKey(dayStart);
  const beats: Beat[] = [];
  for (const event of sky.phases) {
    if (dayKey(event.time) !== key) continue;
    beats.push({ time: event.time.getTime(), weight: 100, text: phaseBeat(event) });
  }
  for (const event of sky.stations) {
    if (dayKey(event.time) !== key || !known(event.body)) continue;
    const weight = event.body === 'Saturn' || event.body === 'Jupiter' ? 90 : 50;
    beats.push({
      time: event.time.getTime(),
      weight,
      text: `${partOfDay(event.time)} ${BODIES[event.body].name}: ${stationLife(event)}.`,
    });
  }
  for (const event of sky.ingresses) {
    if (dayKey(event.time) !== key || event.body !== 'Moon') continue;
    beats.push({
      time: event.time.getTime(),
      weight: 60,
      text: `${partOfDay(event.time)} Луна переходит ${SIGN_INTO[event.signIndex]}: ${ingressTone(event.signIndex)}.`,
    });
  }
  for (const event of sky.angles) {
    if (dayKey(event.time) !== key || !known(event.body1) || !known(event.body2)) continue;
    const lights =
      (event.body1 === 'Sun' && event.body2 === 'Moon') || (event.body2 === 'Sun' && event.body1 === 'Moon');
    if (lights && nearPhase(sky, event.time.getTime())) continue;
    const effect = pairEffect(event.body1, event.body2, event.kind);
    if (!effect) continue;
    const who = luminaryLabel(event);
    const text = who
      ? `${partOfDay(event.time)} ${who} и ${BODIES[otherBody(event, who)].name}: ${effect}.`
      : `${partOfDay(event.time)} ${effect}.`;
    beats.push({ time: event.time.getTime(), weight: aspectWeight(event), text });
  }
  return beats;
}

function dayLines(sky: WeekSky, dayStart: Date): string[] {
  const beats = dayBeats(sky, dayStart);
  if (beats.length === 0) {
    const sign = signIndex(eclipticOf('Moon', dayStart).lon);
    return [`Луна ${SIGN_IN[sign]}. ${cap(elementTone(sign))}.`];
  }
  const chosen = [...beats].sort((a, b) => b.weight - a.weight || a.time - b.time).slice(0, 3);
  chosen.sort((a, b) => a.time - b.time);
  return chosen.map((beat) => beat.text);
}

function rangeLabel(start: Date): string {
  const last = addMoscowDays(start, 6);
  const from = moscowParts(start);
  const to = moscowParts(last);
  if (from.month === to.month && from.year === to.year) {
    const month = dayMonth.format(last).split(' ').slice(1).join(' ');
    return `${from.day}–${to.day} ${month}`;
  }
  return `${dayMonthLabel(start)} — ${dayMonthLabel(last)}`;
}

function dayLabel(date: Date): string {
  const weekday = WEEKDAY_RU[moscowParts(date).weekday];
  if (!weekday) throw new Error('неизвестный день недели');
  return `${weekday}, ${dayMonthLabel(date)}`;
}

const NATAL_DATIVE: Partial<Record<BodyId, string>> = {
  Sun: 'вашему Солнцу',
  Moon: 'вашей Луне',
  Mercury: 'вашему Меркурию',
  Venus: 'вашей Венере',
  Mars: 'вашему Марсу',
  Jupiter: 'вашему Юпитеру',
  Saturn: 'вашему Сатурну',
};

function hitRank(hit: NatalHit): number {
  const clash = hit.kind === 'quadrature' || hit.kind === 'opposition';
  if (hit.natal === 'Saturn' && clash) return 5;
  if (hit.natal === 'Mars' && clash) return 4;
  if (clash) return 3;
  return 1;
}

function hitSentence(hit: NatalHit): string {
  const name = NATAL_DATIVE[hit.natal];
  const effect = name ? contactEffect(hit.natal, hit.kind) : null;
  if (!name || !effect) return `${partOfDay(hit.time)} Луна проходит точный угол.`;
  return `${partOfDay(hit.time)} Луна к ${name}: ${effect}.`;
}

function personalReading(sky: WeekSky, natal: NatalChart): WeekReading {
  const sun = natal.bodies.find((point) => point.body === 'Sun');
  const moon = natal.bodies.find((point) => point.body === 'Moon');
  if (!sun || !moon) throw new Error('нет светил рождения');
  const hits = moonToNatal(sky, natal);
  const main = [...hits].sort((a, b) => hitRank(b) - hitRank(a) || a.time.getTime() - b.time.getTime())[0];
  const timeNote = natal.timeKnown
    ? ''
    : ' Время не указано: взято 12:00 в этом месте, Луна могла стоять в соседнем знаке.';
  const point = main
    ? ` Главное: ${weekdayIn(main.time)} Луна к ${NATAL_DATIVE[main.natal]}, ${contactEffect(main.natal, main.kind)}.`
    : ' На этой неделе Луна не делает точного угла к вашим планетам.';
  const lead = [
    `Вывод. Для ${natal.placeLabel}. Ваше Солнце ${SIGN_IN[sun.signIndex]}, Луна ${SIGN_IN[moon.signIndex]}.${timeNote}${point}`,
  ];
  const days: DayReading[] = [];
  for (let index = 0; index < 7; index += 1) {
    const dayStart = addMoscowDays(sky.start, index);
    const key = dayKey(dayStart);
    const lines = hits
      .filter((hit) => dayKey(hit.time) === key)
      .slice(0, 3)
      .map((hit) => hitSentence(hit));
    days.push({
      label: dayLabel(dayStart),
      lines: lines.length > 0 ? lines : ['Точного касания вашей карты нет.'],
    });
  }
  return { range: rangeLabel(sky.start), lead, days };
}

export function composeForecast(sky: WeekSky, natal?: NatalChart): WeekReading {
  if (natal) return personalReading(sky, natal);
  const lead = [weekVerdict(sky)];
  const days: DayReading[] = [];
  for (let index = 0; index < 7; index += 1) {
    const dayStart = addMoscowDays(sky.start, index);
    days.push({ label: dayLabel(dayStart), lines: dayLines(sky, dayStart) });
  }
  return { range: rangeLabel(sky.start), lead, days };
}
