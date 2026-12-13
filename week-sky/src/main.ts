import { addWeeks, weekContaining } from './clock.ts';
import { computeWeek, type WeekSky } from './events.ts';
import { composeForecast, type WeekReading } from './forecast.ts';
import { formatDegMin } from './format.ts';
import {
  ACCURACY,
  BODIES,
  DIRECT,
  DISCLAIMER,
  NEXT_WEEK,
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

let weekStart = weekContaining(new Date()).start;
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

function skyFor(start: Date, end: Date): WeekSky {
  if (cached && cached.key === start.getTime()) return cached.sky;
  const sky = computeWeek(start, end);
  cached = { key: start.getTime(), sky };
  return sky;
}

function renderReading(reading: WeekReading): DocumentFragment {
  const fragment = document.createDocumentFragment();
  const lead = document.createElement('section');
  lead.className = 'lead';
  for (const line of reading.lead) lead.append(paragraph(line));
  fragment.append(lead);
  for (const day of reading.days) {
    const article = document.createElement('article');
    article.append(heading('h2', day.label));
    for (const line of day.lines) article.append(paragraph(line));
    fragment.append(article);
  }
  return fragment;
}

function renderPositions(sky: WeekSky): HTMLElement {
  const details = document.createElement('details');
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
    out.replaceChildren(paragraph(errorText(err)));
  }
}

function mount(): void {
  const app = document.querySelector('#app');
  if (!app) return;
  app.append(heading('h1', TITLE));
  const range = document.createElement('p');
  range.id = 'range';
  range.className = 'range';
  const nav = document.createElement('div');
  nav.className = 'nav';
  const prev = document.createElement('button');
  prev.type = 'button';
  prev.textContent = PREV_WEEK;
  const next = document.createElement('button');
  next.type = 'button';
  next.textContent = NEXT_WEEK;
  nav.append(prev, next);
  const out = document.createElement('div');
  out.id = 'out';
  app.append(range, nav, out);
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
  render();
  bootTelegram();
}

mount();
