import { addWeeks, formatMoscow, weekContaining } from './clock.ts';
import { computeWeek, type AngleEvent, type IngressEvent, type PhaseEvent, type PositionRow, type StationEvent, type WeekSky } from './events.ts';
import { formatDegMin } from './format.ts';
import { signLayer, touchesSign, weekBodiesInSign } from './layer.ts';
import { eclipticOf, signIndex } from './place.ts';
import {
  ACCURACY,
  ANGLE_EMPTY,
  ANGLE_HEADING,
  ASPECT_NAME,
  BODIES,
  BODY_ORDER,
  COL_BODY,
  COL_DEGREE,
  COL_DIRECTION,
  COL_SIGN,
  DIRECT,
  DISCLAIMER,
  EVENTS_IN_SIGN,
  EVENTS_IN_SIGN_EMPTY,
  DISHARMONIC,
  DISTANCE,
  DOMICILE_LINE,
  HARMONIC,
  IN_SIGN,
  INGRESS_EMPTY,
  INGRESS_HEADING,
  INGRESS_WORD,
  NEXT_WEEK,
  PHASE_EMPTY,
  PHASE_HEADING,
  PHASE_NAME,
  PHASE_QUALITY,
  POSITIONS,
  PREV_WEEK,
  RETROGRADE,
  ROOT_TOLERANCE,
  SIGN_NAMES,
  SIGN_UNSELECTED,
  SIGN_WORD,
  SIGNS,
  SPEED_FALLS,
  SPEED_GROWS,
  STATION_EMPTY,
  STATION_HEADING,
  STATION_WORD,
  TITLE,
  UNCONNECTED,
  WEEK_EXCLUSIVE,
  WEEK_NOTE,
  type AspectKind,
  type BodyId,
} from './lexicon.ts';

interface TelegramWebApp {
  ready(): void;
  expand(): void;
}

let weekStart = weekContaining(new Date()).start;
let selectedSign: number | null = null;
let cached: { key: number; sky: WeekSky } | null = null;

function telegramWebApp(): TelegramWebApp | null {
  const host = (window as Window & { Telegram?: { WebApp?: TelegramWebApp } }).Telegram;
  if (!host?.WebApp) return null;
  return host.WebApp;
}

function bootTelegram(): void {
  const webApp = telegramWebApp();
  if (!webApp) return;
  webApp.ready();
  webApp.expand();
}

function paragraph(text: string, className?: string): HTMLParagraphElement {
  const node = document.createElement('p');
  if (className) node.className = className;
  node.textContent = text;
  return node;
}

function heading(level: 'h1' | 'h2', text: string): HTMLHeadingElement {
  const node = document.createElement(level);
  node.textContent = text;
  return node;
}

function errorText(err: unknown): string {
  if (err instanceof Error && err.message) return err.message;
  return String(err);
}

function directionWord(direction: 'direct' | 'retrograde'): string {
  return direction === 'retrograde' ? RETROGRADE : DIRECT;
}

function bodyName(id: BodyId): string {
  return BODIES[id].name;
}

function signLines(index: number): string[] {
  const sign = SIGNS[index];
  const lines = [sign.element, sign.triangle, sign.cross];
  if (sign.equinoxOrSolstice) lines.push(sign.equinoxOrSolstice);
  return lines;
}

function appendLines(parent: ParentNode, lines: string[], className: string): void {
  for (const line of lines) parent.append(paragraph(line, className));
}

function renderPositions(rows: PositionRow[]): HTMLElement {
  const section = document.createElement('section');
  section.append(heading('h2', POSITIONS));
  section.append(paragraph(`${COL_BODY}, ${COL_DEGREE}, ${COL_SIGN}, ${COL_DIRECTION}`, 'small'));
  const list = document.createElement('ul');
  list.className = 'positions';
  for (const row of rows) {
    const item = document.createElement('li');
    const line = document.createElement('p');
    line.textContent = `${bodyName(row.body)}, ${formatDegMin(row.degree)} ${SIGN_NAMES[row.signIndex]}, ${directionWord(row.direction)}`;
    item.append(line);
    for (const phrase of BODIES[row.body].phrases) item.append(paragraph(phrase, 'hint'));
    const signName = SIGN_NAMES[row.signIndex];
    for (const note of signLines(row.signIndex)) item.append(paragraph(`${signName}: ${note}`, 'hint'));
    list.append(item);
  }
  section.append(list);
  return section;
}

function renderGroup(parent: HTMLElement, title: string, ids: readonly string[], caption?: string): void {
  if (ids.length === 0) return;
  parent.append(heading('h2', title));
  if (caption) parent.append(paragraph(caption, 'hint'));
  const list = document.createElement('ul');
  for (const id of ids) {
    const item = document.createElement('li');
    item.textContent = bodyName(id as BodyId);
    list.append(item);
  }
  parent.append(list);
}

function aspectCaption(kind: AspectKind): string | undefined {
  if (kind === 'sextile' || kind === 'trine') return HARMONIC;
  if (kind === 'quadrature' || kind === 'opposition') return DISHARMONIC;
  return undefined;
}

function longitudeSign(body: BodyId, time: Date): number {
  return signIndex(eclipticOf(body, time).lon);
}

function renderSignEvents(sky: WeekSky, selected: number): HTMLElement {
  const items: { time: number; node: HTMLLIElement }[] = [];
  for (const event of sky.ingresses) {
    if (event.signIndex === selected) items.push({ time: event.time.getTime(), node: renderIngress(event) });
  }
  for (const event of sky.angles) {
    const signs = [longitudeSign(event.body1, event.time), longitudeSign(event.body2, event.time)];
    if (touchesSign(signs, selected)) items.push({ time: event.time.getTime(), node: renderAngle(event) });
  }
  for (const event of sky.phases) {
    const signs = [longitudeSign('Moon', event.time), longitudeSign('Sun', event.time)];
    if (touchesSign(signs, selected)) items.push({ time: event.time.getTime(), node: renderPhase(event) });
  }
  for (const event of sky.stations) {
    if (longitudeSign(event.body, event.time) === selected) items.push({ time: event.time.getTime(), node: renderStation(event) });
  }
  items.sort((a, b) => a.time - b.time);
  const section = document.createElement('section');
  section.append(heading('h2', EVENTS_IN_SIGN));
  if (items.length === 0) {
    section.append(paragraph(EVENTS_IN_SIGN_EMPTY));
    return section;
  }
  const list = document.createElement('ul');
  for (const item of items) list.append(item.node);
  section.append(list);
  return section;
}

function renderSignLayer(sky: WeekSky, selected: number): HTMLElement {
  const section = document.createElement('section');
  section.append(heading('h2', SIGN_NAMES[selected]));
  appendLines(section, signLines(selected), 'hint');
  const domicile = SIGNS[selected].domicileBody;
  section.append(paragraph(`${DOMICILE_LINE}: ${bodyName(domicile)}`, 'hint'));
  const rows = sky.positions;
  const layer = signLayer(
    rows.map((row) => ({ id: row.body, signIndex: row.signIndex })),
    selected,
  );
  const inSign = weekBodiesInSign(
    rows.map((row) => ({ id: row.body, signIndex: row.signIndex })),
    sky.ingresses.map((event) => ({ id: event.body, signIndex: event.signIndex })),
    selected,
    BODY_ORDER,
  );
  renderGroup(section, IN_SIGN, inSign);
  renderGroup(section, ASPECT_NAME.sextile, layer.sextile, aspectCaption('sextile'));
  renderGroup(section, ASPECT_NAME.quadrature, layer.quadrature, aspectCaption('quadrature'));
  renderGroup(section, ASPECT_NAME.trine, layer.trine, aspectCaption('trine'));
  renderGroup(section, ASPECT_NAME.opposition, layer.opposition, aspectCaption('opposition'));
  section.append(paragraph(UNCONNECTED, 'hint'));
  section.append(renderSignEvents(sky, selected));
  return section;
}

function renderIngress(event: IngressEvent): HTMLLIElement {
  const item = document.createElement('li');
  item.append(paragraph(formatMoscow(event.time)));
  item.append(
    paragraph(
      `${bodyName(event.body)}, ${INGRESS_WORD} ${SIGN_NAMES[event.signIndex]}, ${directionWord(event.direction)}`,
    ),
  );
  const sign = SIGNS[event.signIndex];
  item.append(paragraph(sign.cross, 'hint'));
  if (sign.equinoxOrSolstice) item.append(paragraph(sign.equinoxOrSolstice, 'hint'));
  return item;
}

function renderAngle(event: AngleEvent): HTMLLIElement {
  const item = document.createElement('li');
  item.append(paragraph(formatMoscow(event.time)));
  item.append(paragraph(`${bodyName(event.body1)} и ${bodyName(event.body2)}, ${event.name}`));
  item.append(paragraph(event.caption, 'hint'));
  item.append(paragraph(`${formatDegMin(event.distance)} ${DISTANCE}`, 'hint'));
  return item;
}

function renderPhase(event: PhaseEvent): HTMLLIElement {
  const item = document.createElement('li');
  item.append(paragraph(formatMoscow(event.time)));
  item.append(paragraph(PHASE_NAME[event.quarter]));
  item.append(paragraph(PHASE_QUALITY[event.quarter], 'hint'));
  return item;
}

function renderStation(event: StationEvent): HTMLLIElement {
  const item = document.createElement('li');
  item.append(paragraph(formatMoscow(event.time)));
  item.append(paragraph(`${bodyName(event.body)}, ${STATION_WORD}`));
  item.append(paragraph(event.speed === 'falls' ? SPEED_FALLS : SPEED_GROWS, 'hint'));
  return item;
}

function renderEventSection<T>(title: string, empty: string, events: readonly T[], render: (event: T) => HTMLLIElement): HTMLElement {
  const section = document.createElement('section');
  section.append(heading('h2', title));
  if (events.length === 0) {
    section.append(paragraph(empty));
    return section;
  }
  const list = document.createElement('ul');
  for (const event of events) list.append(render(event));
  section.append(list);
  return section;
}

function renderSky(sky: WeekSky, selected: number | null): DocumentFragment {
  const fragment = document.createDocumentFragment();
  fragment.append(renderPositions(sky.positions));
  if (selected !== null) fragment.append(renderSignLayer(sky, selected));
  fragment.append(paragraph(ROOT_TOLERANCE, 'small'));
  fragment.append(renderEventSection(INGRESS_HEADING, INGRESS_EMPTY, sky.ingresses, renderIngress));
  fragment.append(renderEventSection(ANGLE_HEADING, ANGLE_EMPTY, sky.angles, renderAngle));
  fragment.append(renderEventSection(PHASE_HEADING, PHASE_EMPTY, sky.phases, renderPhase));
  fragment.append(renderEventSection(STATION_HEADING, STATION_EMPTY, sky.stations, renderStation));
  return fragment;
}

function skyFor(start: Date, end: Date): WeekSky {
  if (cached && cached.key === start.getTime()) return cached.sky;
  const sky = computeWeek(start, end);
  cached = { key: start.getTime(), sky };
  return sky;
}

function render(): void {
  const range = document.querySelector('#range');
  const out = document.querySelector('#out');
  if (!range || !out) return;
  try {
    const end = addWeeks(weekStart, 1);
    range.textContent = `${formatMoscow(weekStart)} — ${formatMoscow(end)}. ${WEEK_EXCLUSIVE}`;
    const sky = skyFor(weekStart, end);
    out.replaceChildren(renderSky(sky, selectedSign));
  } catch (err) {
    out.replaceChildren(paragraph(errorText(err)));
  }
}

function mount(): void {
  const app = document.querySelector('#app');
  if (!app) return;
  app.append(heading('h1', TITLE));
  app.append(paragraph(DISCLAIMER));
  app.append(paragraph(WEEK_NOTE));
  app.append(paragraph(ACCURACY));
  const nav = document.createElement('div');
  nav.className = 'nav';
  const prev = document.createElement('button');
  prev.type = 'button';
  prev.textContent = PREV_WEEK;
  const next = document.createElement('button');
  next.type = 'button';
  next.textContent = NEXT_WEEK;
  nav.append(prev, next);
  const range = document.createElement('p');
  range.id = 'range';
  const label = document.createElement('label');
  label.htmlFor = 'sign';
  label.textContent = SIGN_WORD;
  const select = document.createElement('select');
  select.id = 'sign';
  const blank = document.createElement('option');
  blank.value = '';
  blank.textContent = SIGN_UNSELECTED;
  select.append(blank);
  SIGN_NAMES.forEach((name, index) => {
    const option = document.createElement('option');
    option.value = String(index);
    option.textContent = name;
    select.append(option);
  });
  const out = document.createElement('div');
  out.id = 'out';
  app.append(nav, range, label, select, out);
  prev.addEventListener('click', () => {
    weekStart = addWeeks(weekStart, -1);
    cached = null;
    render();
  });
  next.addEventListener('click', () => {
    weekStart = addWeeks(weekStart, 1);
    cached = null;
    render();
  });
  select.addEventListener('change', () => {
    selectedSign = select.value === '' ? null : Number(select.value);
    render();
  });
  render();
  bootTelegram();
}

mount();
