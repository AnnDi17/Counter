import * as Astronomy from 'astronomy-engine';
import { addMoscowDays, formatMoscowClock, moscowParts } from './clock.ts';
import type { AngleEvent, IngressEvent, PhaseEvent, StationEvent, WeekSky } from './events.ts';
import { eclipticOf, signIndex } from './place.ts';
import {
  ANGLE_HOLDS,
  BODIES,
  BODILY,
  NATURE_CLAUSE,
  PHASE_GENITIVE,
  PHASE_NAME,
  PHASE_SENSE,
  PHASE_WINDOW,
  QUIET_DAY,
  READER_KEY,
  SIGN_IN,
  SIGN_INTO,
  SIGNS,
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

const MALEFIC = new Set<BodyId>(['Mars', 'Saturn']);
const BENEFIC = new Set<BodyId>(['Venus', 'Jupiter']);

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

const SIGN_READING = [
  'равноденственный: в его начале день равен ночи',
  'твёрдый: то, чем держался предыдущий знак, здесь крепче',
  'двутелый: здесь конец одного сезона и начало другого',
  'солнцестоянный: Солнце поворачивает, и начинается лето',
  'твёрдый: то, чем держался предыдущий знак, здесь крепче',
  'двутелый: здесь конец одного сезона и начало другого',
  'равноденственный: в его начале день равен ночи',
  'твёрдый: то, чем держался предыдущий знак, здесь крепче',
  'двутелый: здесь конец одного сезона и начало другого',
  'солнцестоянный: Солнце поворачивает, и начинается зима',
  'твёрдый: то, чем держался предыдущий знак, здесь крепче',
  'двутелый: здесь конец одного сезона и начало другого',
] as const;

function temperamentSense(sign: number): string {
  switch (sign % 4) {
    case 0:
      return 'воздух теплее, и всему, что растёт, легче, но воздух и суше, так что расти труднее';
    case 1:
      return 'воздух суше и холоднее, всему, что растёт, труднее';
    case 2:
      return 'воздух теплее и влажнее, всему, что растёт, легче';
    default:
      return 'воздух холоднее, и всему, что растёт, труднее, но воздух и влажнее, так что расти легче';
  }
}

function sunClause(sign: number): string {
  const where = `Солнце ${SIGN_IN[sign]}`;
  switch (sign % 4) {
    case 0:
      return `${where} и греет воздух, и сушит его: всему, что растёт, и легче, и труднее сразу`;
    case 1:
      return `${where} сушит и холодит воздух: всему, что растёт, труднее`;
    case 2:
      return `${where} греет воздух и делает его влажнее: всему, что растёт, легче`;
    default:
      return `${where} и холодит воздух, и делает его влажнее: всему, что растёт, и труднее, и легче сразу`;
  }
}

function cap(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function weekdayIn(date: Date): string {
  const label = WEEKDAY_IN[moscowParts(date).weekday];
  if (!label) throw new Error('неизвестный день недели');
  return label;
}

function placeSentence(sign: number): string {
  return `Луна ${SIGN_IN[sign]}. ${cap(temperamentSense(sign))}. ${SIGNS[sign].name} — ${SIGN_READING[sign]}.`;
}

function naturesOf(event: AngleEvent): string {
  const clauses = [NATURE_CLAUSE[event.body1], NATURE_CLAUSE[event.body2]].filter((item): item is string => Boolean(item));
  if (clauses.length === 0) return '';
  const joined: Partial<Record<BodyId, string>> = {
    Sun: 'Солнцу',
    Moon: 'Луне',
    Venus: 'Венере',
    Mars: 'Марсу',
    Jupiter: 'Юпитеру',
    Saturn: 'Сатурну',
  };
  let mercury = '';
  const other = event.body1 === 'Mercury' ? event.body2 : event.body2 === 'Mercury' ? event.body1 : null;
  if (other && joined[other]) {
    mercury = ` Меркурий присоединяется к ${joined[other]} и берёт то же действие.`;
  }
  return ` ${clauses.join(', ')}.${mercury}`;
}

export function angleSentence(event: AngleEvent, clock: string | null, when?: string): string {
  const who = `${BODIES[event.body1].name} и ${BODIES[event.body2].name}`;
  const opener = when ? `${when.charAt(0).toUpperCase()}${when.slice(1)} ` : '';
  let sense: string;
  if (event.kind === 'conjunction' && event.caption === BODILY) {
    sense = `${opener}${who} сходятся в одном градусе и по одну сторону эклиптики, поэтому действуют как одно тело.`;
  } else if (event.kind === 'conjunction') {
    sense = `${opener}${who} сходятся в одном градусе.`;
  } else if (event.kind === 'sextile' || event.kind === 'trine') {
    sense = `${opener}${who} ${ASPECT_IN[event.kind]}. Знаки одного рода, поэтому их действие складывается в одну сторону.`;
  } else {
    sense = `${opener}${who} ${ASPECT_IN[event.kind]}. Знаки разного рода, поэтому их действие в одну сторону не складывается.`;
  }
  const timed = clock ? ` Точный миг в ${clock}.` : '';
  return `${sense}${naturesOf(event)}${timed}`;
}

function ingressSentence(event: IngressEvent): string {
  const clock = formatMoscowClock(event.time);
  const sign = SIGNS[event.signIndex];
  if (event.body === 'Moon') {
    return `Луна входит ${SIGN_INTO[event.signIndex]}. ${cap(temperamentSense(event.signIndex))}. ${sign.name} — ${SIGN_READING[event.signIndex]}. Точный миг в ${clock}.`;
  }
  const retro = event.direction === 'retrograde' ? ' Движение попятное, поэтому вход идёт вспять.' : '';
  return `${BODIES[event.body].name} входит ${SIGN_INTO[event.signIndex]}. ${cap(temperamentSense(event.signIndex))}. ${sign.name} — ${SIGN_READING[event.signIndex]}.${retro} Точный миг в ${clock}.`;
}

function phaseTitle(quarter: PhaseEvent['quarter']): string {
  const name = PHASE_NAME[quarter];
  return name.charAt(0).toUpperCase() + name.slice(1);
}

function phaseSentence(event: PhaseEvent): string {
  const clock = formatMoscowClock(event.time);
  return `${phaseTitle(event.quarter)}. С этой фазы ${PHASE_SENSE[event.quarter]}, и это сильнее, чем до неё. ${PHASE_WINDOW} Точный миг в ${clock}.`;
}

function classical(body: BodyId): boolean {
  return NATURE_CLAUSE[body] !== undefined;
}

function stationSentence(event: StationEvent): string {
  const clock = formatMoscowClock(event.time);
  const sense =
    event.speed === 'falls'
      ? 'после стояния слабее: собственное движение убывает'
      : 'после стояния сильнее: собственное движение прибывает';
  return `${BODIES[event.body].name} стоит и ${sense}. Точный миг в ${clock}.`;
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

function otherBody(event: AngleEvent): BodyId | null {
  if (event.body1 !== 'Sun' && event.body1 !== 'Moon') return event.body1;
  if (event.body2 !== 'Sun' && event.body2 !== 'Moon') return event.body2;
  return null;
}

function luminaryWith(angles: readonly AngleEvent[], kinds: Set<BodyId>): AngleEvent | null {
  const found = angles
    .filter((event) => {
      const other = otherBody(event);
      return other !== null && kinds.has(other);
    })
    .sort((a, b) => a.time.getTime() - b.time.getTime());
  return found[0] ?? null;
}

function seasonLines(sky: WeekSky): string[] {
  const sun = sky.positions.find((row) => row.body === 'Sun');
  if (!sun) throw new Error('нет Солнца');
  const ingresses = sky.ingresses.filter((event) => event.body === 'Sun').sort((a, b) => a.time.getTime() - b.time.getTime());
  if (ingresses.length === 0) {
    const sign = SIGNS[sun.signIndex];
    return [`На этой неделе ${sunClause(sun.signIndex)}. ${sign.name} — ${SIGN_READING[sun.signIndex]}.`];
  }
  const lines = [
    `До входа Солнца сезон держит ${SIGNS[sun.signIndex].name}: ${temperamentSense(sun.signIndex)}. ${SIGN_READING[sun.signIndex]}.`,
  ];
  for (const event of ingresses) {
    const sign = SIGNS[event.signIndex];
    lines.push(
      `${cap(weekdayIn(event.time))} Солнце входит ${SIGN_INTO[event.signIndex]}. ${cap(temperamentSense(event.signIndex))}. ${sign.name} — ${SIGN_READING[event.signIndex]}.`,
    );
  }
  return lines;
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
  const turn = sky.ingresses.find((event) => event.body === 'Sun');
  const sunLine = turn
    ? `До входа ${sunClause(sun.signIndex)}. С ${weekdayIn(turn.time)} ${sunClause(turn.signIndex)}`
    : sunClause(sun.signIndex);
  return `Вывод. ${cap(moon)}. ${sunLine}.`;
}

function moonLines(sky: WeekSky): string[] {
  const later = sky.phases.filter((event) => event.time.getTime() > sky.start.getTime());
  const atStart = sky.phases.filter((event) => event.time.getTime() <= sky.start.getTime());
  if (later.length === 0 && atStart.length === 0) {
    return [`${cap(PHASE_SENSE[quarterAt(sky.start)])}.`];
  }
  const lines: string[] = [];
  if (atStart.length > 0) {
    const phase = atStart[0];
    lines.push(`В начале недели ${PHASE_NAME[phase.quarter]}: ${PHASE_SENSE[phase.quarter]}. ${PHASE_WINDOW}`);
  } else {
    lines.push(
      `До ${PHASE_GENITIVE[later[0].quarter]} ${weekdayIn(later[0].time)} ${PHASE_SENSE[quarterAt(sky.start)]}. С ${PHASE_GENITIVE[later[0].quarter]} ${PHASE_SENSE[later[0].quarter]}, и это сильнее, чем до него. ${PHASE_WINDOW}`,
    );
  }
  const following = atStart.length > 0 ? later : later.slice(1);
  for (const phase of following) {
    lines.push(
      `С ${PHASE_GENITIVE[phase.quarter]} ${weekdayIn(phase.time)} ${PHASE_SENSE[phase.quarter]}, и это сильнее прежнего. ${PHASE_WINDOW}`,
    );
  }
  return lines;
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

export function composeForecast(sky: WeekSky): WeekReading {
  const lead = [weekVerdict(sky), READER_KEY, ...seasonLines(sky), ...moonLines(sky)];
  const sunMoon = sky.angles
    .filter((event) => event.body1 === 'Sun' && event.body2 === 'Moon')
    .sort((a, b) => a.time.getTime() - b.time.getTime());
  for (const event of sunMoon) lead.push(angleSentence(event, null, weekdayIn(event.time)));
  if (sunMoon.length > 0) lead.push(ANGLE_HOLDS);
  for (const event of [luminaryWith(sky.angles, MALEFIC), luminaryWith(sky.angles, BENEFIC)]) {
    if (event) lead.push(angleSentence(event, null, weekdayIn(event.time)));
  }

  const days: DayReading[] = [];
  let previousSign: number | null = null;
  for (let index = 0; index < 7; index += 1) {
    const dayStart = addMoscowDays(sky.start, index);
    const key = dayKey(dayStart);
    const moonSign = signIndex(eclipticOf('Moon', dayStart).lon);
    const timed: { time: number; text: string }[] = [];
    for (const event of sky.ingresses) {
      if (dayKey(event.time) === key && classical(event.body)) timed.push({ time: event.time.getTime(), text: ingressSentence(event) });
    }
    for (const event of sky.angles) {
      if (dayKey(event.time) === key && classical(event.body1) && classical(event.body2)) {
        timed.push({ time: event.time.getTime(), text: angleSentence(event, formatMoscowClock(event.time)) });
      }
    }
    for (const event of sky.phases) {
      if (dayKey(event.time) === key) timed.push({ time: event.time.getTime(), text: phaseSentence(event) });
    }
    for (const event of sky.stations) {
      if (dayKey(event.time) === key && classical(event.body)) timed.push({ time: event.time.getTime(), text: stationSentence(event) });
    }
    timed.sort((a, b) => a.time - b.time);
    const morning =
      previousSign === moonSign
        ? `Утром Луна всё ещё ${SIGN_IN[moonSign]}: ${temperamentSense(moonSign)}.`
        : `Утром ${placeSentence(moonSign)}`;
    previousSign = moonSign;
    const lines = [morning, ...timed.map((item) => item.text)];
    if (timed.length === 0) lines.push(QUIET_DAY);
    days.push({ label: dayLabel(dayStart), lines });
  }

  return { range: rangeLabel(sky.start), lead, days };
}
