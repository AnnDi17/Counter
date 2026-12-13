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

function kicker(text: string): HTMLParagraphElement {
  return paragraph(text, 'kicker');
}

function renderReading(reading: WeekReading): DocumentFragment {
  const fragment = document.createDocumentFragment();
  fragment.append(kicker('Как читать'));
  const lead = document.createElement('section');
  lead.className = 'group lead';
  for (const line of reading.lead) {
    lead.append(paragraph(line, line === READER_KEY ? 'key' : undefined));
  }
  fragment.append(lead);
  fragment.append(kicker('По дням'));
  const days = document.createElement('div');
  days.className = 'group';
  for (const day of reading.days) {
    const article = document.createElement('article');
    const head = document.createElement('header');
    head.className = 'day-head';
    const comma = day.label.indexOf(', ');
    head.append(heading('h2', comma === -1 ? day.label : day.label.slice(0, comma)));
    if (comma !== -1) {
      const date = document.createElement('p');
      date.className = 'day-date';
      date.textContent = day.label.slice(comma + 2);
      head.append(date);
    }
    article.append(head);
    for (const line of day.lines) article.append(readingLine(line));
    days.append(article);
  }
  fragment.append(days);
  return fragment;
}

function renderPositions(sky: WeekSky): HTMLElement {
  const details = document.createElement('details');
  details.className = 'group';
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

function render(): void {
  const range = document.querySelector('#range');
  const out = document.querySelector('#out');
  if (!range || !out) return;
  try {
    const end = addWeeks(weekStart, 1);
    const sky = skyFor(weekStart, end);
    const reading = composeForecast(sky);
    range.textContent = reading.range;
    out.replaceChildren(renderReading(reading), renderPositions(sky), paragraph(DISCLAIMER, 'note'), paragraph(ACCURACY, 'note'));
  } catch (err) {
    const failure = paragraph(errorText(err));
    failure.setAttribute('role', 'alert');
    out.replaceChildren(failure);
  }
}

function mount(): void {
  const app = document.querySelector('#app');
  if (!app) return;
  const title = heading('h1', TITLE);
  title.className = 'title';
  const range = document.createElement('p');
  range.id = 'range';
  range.className = 'range';
  range.setAttribute('aria-live', 'polite');
  const nav = document.createElement('div');
  nav.className = 'nav';
  const prev = document.createElement('button');
  prev.type = 'button';
  prev.className = 'quiet';
  prev.textContent = PREV_WEEK;
  const next = document.createElement('button');
  next.type = 'button';
  next.className = 'primary';
  next.textContent = NEXT_WEEK;
  nav.append(prev, next);
  const out = document.createElement('div');
  out.id = 'out';
  out.setAttribute('aria-live', 'polite');
  app.append(title, range, nav, out);
  prev.addEventListener('click', () => {
    weekStart = addWeeks(weekStart, -1);
    cached = null;
    syncWeekUrl();
    render();
  });
  next.addEventListener('click', () => {
    weekStart = addWeeks(weekStart, 1);
    cached = null;
    syncWeekUrl();
    render();
  });
  syncWeekUrl();
  render();
  bootTelegram();
}

mount();
