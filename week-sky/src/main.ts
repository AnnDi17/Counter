import { addWeeks, mondayFromKey, mondayKey, weekContaining } from './clock.ts';
import { computeWeek, type WeekSky } from './events.ts';
import { composeForecast, type WeekReading } from './forecast.ts';
import { formatDegMin } from './format.ts';
import {
  ACCURACY,
  BODIES,
  DIRECT,
  DISCLAIMER,
  ERROR_RETRY,
  NEXT_WEEK,
  READER_KEY,
  POSITIONS,
  PREV_WEEK,
  RETROGRADE,
  SIGN_NAMES,
  TITLE,
  type BodyId,
} from './lexicon.ts';

interface TelegramWebApp {
  ready(): void;
  expand(): void;
}

const DAY_NAMES = ['понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота', 'воскресенье'] as const;
const DAY_MS = 24 * 60 * 60 * 1000;

let weekStart = mondayFromKey(new URLSearchParams(location.search).get('week') ?? '') ?? weekContaining(new Date()).start;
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
  const detail = err instanceof Error && err.message ? err.message : String(err);
  return `${detail} ${ERROR_RETRY}`;
}

function moscowDayKey(date: Date): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Moscow',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

function syncWeekUrl(): void {
  const url = new URL(location.href);
  const key = mondayKey(weekStart);
  if (url.searchParams.get('week') === key) return;
  url.searchParams.set('week', key);
  history.replaceState(null, '', url);
}

function skyFor(start: Date, end: Date): WeekSky {
  if (cached && cached.key === start.getTime()) return cached.sky;
  const sky = computeWeek(start, end);
  cached = { key: start.getTime(), sky };
  return sky;
}

const MOMENT = ' Точный миг в ';

function readingLine(text: string): HTMLParagraphElement {
  const node = document.createElement('p');
  const at = text.lastIndexOf(MOMENT);
  if (at === -1) {
    node.textContent = text;
    return node;
  }
  node.textContent = text.slice(0, at).trimEnd();
  const time = document.createElement('span');
  time.className = 'when';
  time.textContent = text.slice(at + 1);
  node.append(time);
  return node;
}

function renderReading(reading: WeekReading): DocumentFragment {
  const fragment = document.createDocumentFragment();
  const lead = document.createElement('section');
  lead.className = 'lead';
  for (const line of reading.lead) {
    lead.append(paragraph(line, line === READER_KEY ? 'key' : undefined));
  }
  fragment.append(lead);
  const days = document.createElement('div');
  days.className = 'days';
  const today = moscowDayKey(new Date());
  reading.days.forEach((day, index) => {
    const article = document.createElement('article');
    article.id = `day-${index}`;
    const dayDate = new Date(weekStart.getTime() + index * DAY_MS);
    if (moscowDayKey(dayDate) === today) article.setAttribute('aria-current', 'date');
    const head = document.createElement('header');
    head.className = 'day-head';
    const comma = day.label.indexOf(', ');
    head.append(heading('h2', comma === -1 ? day.label : day.label.slice(0, comma)));
    const date = document.createElement('p');
    date.className = 'day-date';
    if (comma !== -1) date.textContent = day.label.slice(comma + 2);
    if (article.getAttribute('aria-current') === 'date') {
      if (date.textContent) date.append(' ');
      const mark = document.createElement('span');
      mark.className = 'today';
      mark.textContent = 'сегодня';
      date.append(mark);
    }
    if (date.childNodes.length > 0) head.append(date);
    article.append(head);
    for (const line of day.lines) article.append(readingLine(line));
    days.append(article);
  });
  fragment.append(days);
  return fragment;
}

function renderPositions(sky: WeekSky): HTMLElement {
  const details = document.createElement('details');
  details.className = 'places';
  const summary = document.createElement('summary');
  summary.textContent = POSITIONS;
  details.append(summary);
  const list = document.createElement('ul');
  for (const row of sky.positions) {
    const item = document.createElement('li');
    const direction = row.direction === 'retrograde' ? RETROGRADE : DIRECT;
    item.textContent = `${BODIES[row.body as BodyId].name}, ${formatDegMin(row.degree)} ${SIGN_NAMES[row.signIndex]}, ${direction}`;
    list.append(item);
  }
  details.append(list);
  return details;
}

function accuracyNote(): HTMLParagraphElement {
  const node = document.createElement('p');
  node.className = 'note';
  const text = ACCURACY.replace('±1 угловой', '±1\u00a0угловой');
  const brand = 'Astronomy Engine';
  const at = text.indexOf(brand);
  if (at === -1) {
    node.textContent = text;
    return node;
  }
  node.append(text.slice(0, at));
  const name = document.createElement('span');
  name.setAttribute('translate', 'no');
  name.textContent = brand;
  node.append(name, text.slice(at + brand.length));
  return node;
}

function render(): void {
  const range = document.querySelector('#range');
  const out = document.querySelector('#out');
  if (!range || !out) return;
  try {
    const end = addWeeks(weekStart, 1);
    const sky = skyFor(weekStart, end);
    const reading = composeForecast(sky);
    range.textContent = reading.range;
    out.replaceChildren(renderReading(reading), renderPositions(sky), paragraph(DISCLAIMER, 'note'), accuracyNote());
    fitReadingEdge();
  } catch (err) {
    const failure = paragraph(errorText(err), 'alert');
    failure.setAttribute('role', 'alert');
    out.replaceChildren(failure);
  }
}

function shiftWeek(weeks: number): void {
  weekStart = addWeeks(weekStart, weeks);
  cached = null;
  syncWeekUrl();
  render();
  const reading = document.querySelector('#reading');
  if (reading instanceof HTMLElement) reading.scrollTo(0, 0);
  window.scrollTo(0, 0);
  fitReadingEdge();
}

function fitReadingEdge(): void {
  const reading = document.querySelector('#reading');
  if (!(reading instanceof HTMLElement)) return;
  const view = reading.getBoundingClientRect();
  if (view.height < 40) return;
  let clear = 0;
  let top = 0;
  for (const node of reading.querySelectorAll('p, h2, li')) {
    if (!(node instanceof HTMLElement)) continue;
    for (const box of node.getClientRects()) {
      if (box.height < 1) continue;
      if (box.top < view.bottom - 1 && box.bottom > view.bottom + 0.5) {
        clear = Math.max(clear, view.bottom - box.top + 2);
      }
      if (reading.scrollTop > 2 && box.top < view.top - 0.5 && box.bottom > view.top + 1) {
        top = Math.max(top, box.bottom - view.top + 2);
      }
    }
  }
  reading.style.setProperty('--clear', `${Math.min(Math.ceil(clear), 72)}px`);
  reading.style.setProperty('--top', `${Math.min(Math.ceil(top), 72)}px`);
}

function mount(): void {
  const app = document.querySelector('#app');
  if (!app) return;
  const plate = document.createElement('header');
  plate.className = 'plate';
  const bar = document.createElement('div');
  bar.className = 'plate-bar';
  const title = heading('h1', TITLE);
  title.className = 'title';
  const prev = document.createElement('button');
  prev.type = 'button';
  prev.className = 'quiet';
  prev.textContent = PREV_WEEK;
  bar.append(title, prev);
  const range = document.createElement('p');
  range.id = 'range';
  range.className = 'range';
  range.setAttribute('aria-live', 'polite');
  const nav = document.createElement('nav');
  nav.className = 'day-nav';
  nav.setAttribute('aria-label', 'Дни недели');
  DAY_NAMES.forEach((name, index) => {
    const link = document.createElement('a');
    link.href = `#day-${index}`;
    link.textContent = name;
    nav.append(link);
  });
  plate.append(bar, range, nav);
  const rail = document.createElement('div');
  rail.className = 'rail';
  rail.append(plate);
  const dock = document.createElement('div');
  dock.className = 'dock';
  const next = document.createElement('button');
  next.type = 'button';
  next.className = 'primary';
  next.textContent = NEXT_WEEK;
  dock.append(next);
  const reading = document.createElement('div');
  reading.id = 'reading';
  reading.className = 'column';
  reading.tabIndex = -1;
  const out = document.createElement('div');
  out.id = 'out';
  reading.append(out);
  app.append(rail, reading, dock);
  const wide = window.matchMedia('(min-width: 960px)');
  const placeDock = (): void => {
    if (wide.matches) rail.append(dock);
    else app.append(dock);
    fitReadingEdge();
  };
  wide.addEventListener('change', placeDock);
  placeDock();
  let edgeFrame = 0;
  const scheduleEdge = (): void => {
    cancelAnimationFrame(edgeFrame);
    edgeFrame = requestAnimationFrame(fitReadingEdge);
  };
  reading.addEventListener('scroll', scheduleEdge, { passive: true });
  window.addEventListener('resize', scheduleEdge);
  document.fonts.ready.then(scheduleEdge).catch(() => undefined);
  prev.addEventListener('click', () => shiftWeek(-1));
  next.addEventListener('click', () => shiftWeek(1));
  syncWeekUrl();
  render();
  bootTelegram();
}

mount();
