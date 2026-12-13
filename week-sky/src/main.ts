import { birthInstant, findPlaces, natalChart, type BirthPlace, type NatalChart } from './birth.ts';
import { addWeeks, mondayFromKey, mondayKey, weekContaining } from './clock.ts';
import { computeWeek, type WeekSky } from './events.ts';
import { composeForecast, type WeekReading } from './forecast.ts';
import { formatDegMin } from './format.ts';
import {
  ACCURACY,
  BIRTH_DATE,
  BIRTH_GO,
  BIRTH_MISS,
  BIRTH_OTHER,
  BIRTH_PICK,
  BIRTH_PLACE,
  BIRTH_TIME,
  BIRTH_TIME_HINT,
  BODIES,
  DIRECT,
  DISCLAIMER,
  ERROR_RETRY,
  NEXT_WEEK,
  PERSONAL_NOTE,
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

const BIRTH_KEY = 'nedelnoe-nebo-birth';

interface SavedBirth {
  date: string;
  time: string;
  place: BirthPlace;
}

let weekStart = mondayFromKey(new URLSearchParams(location.search).get('week') ?? '') ?? weekContaining(new Date()).start;
let cached: { key: number; sky: WeekSky } | null = null;
let savedBirth = readBirth();
let natal: NatalChart | null = chartFrom(savedBirth);

function readBirth(): SavedBirth | null {
  try {
    const raw = localStorage.getItem(BIRTH_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedBirth>;
    if (!parsed.date || !parsed.place?.timezone || !parsed.place.label) return null;
    return { date: parsed.date, time: parsed.time ?? '', place: parsed.place };
  } catch {
    return null;
  }
}

function chartFrom(birth: SavedBirth | null): NatalChart | null {
  if (!birth) return null;
  try {
    return natalChart(birthInstant(birth.date, birth.time, birth.place.timezone), birth.place.label, birth.time !== '');
  } catch {
    return null;
  }
}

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
  reading.lead.forEach((line, index) => {
    lead.append(paragraph(line, index === 0 ? 'key' : undefined));
  });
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
    const reading = composeForecast(sky, natal ?? undefined);
    range.textContent = reading.range;
    const note = natal ? PERSONAL_NOTE : DISCLAIMER;
    out.replaceChildren(renderReading(reading), renderPositions(sky), paragraph(note, 'note'), accuracyNote());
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
  reading.append(birthForm(), out);
  app.append(rail, reading, dock);
  const wide = window.matchMedia('(min-width: 960px)');
  const placeDock = (): void => {
    if (wide.matches) rail.append(dock);
    else app.append(dock);
  };
  wide.addEventListener('change', placeDock);
  placeDock();
  prev.addEventListener('click', () => shiftWeek(-1));
  next.addEventListener('click', () => shiftWeek(1));
  syncWeekUrl();
  render();
  bootTelegram();
}

function labeled(title: string, input: HTMLInputElement): HTMLLabelElement {
  const node = document.createElement('label');
  const caption = document.createElement('span');
  caption.textContent = title;
  node.append(caption, input);
  return node;
}

function birthForm(): HTMLFormElement {
  const form = document.createElement('form');
  form.className = 'birth';
  const date = document.createElement('input');
  date.type = 'date';
  date.name = 'date';
  date.required = true;
  date.setAttribute('autocomplete', 'bday');
  date.value = savedBirth?.date ?? '';
  const time = document.createElement('input');
  time.type = 'time';
  time.name = 'time';
  time.autocomplete = 'off';
  time.value = savedBirth?.time ?? '';
  const place = document.createElement('input');
  place.type = 'text';
  place.name = 'place';
  place.required = true;
  place.autocomplete = 'off';
  place.enterKeyHint = 'search';
  place.value = savedBirth?.place.label ?? '';
  const go = document.createElement('button');
  go.type = 'submit';
  go.className = 'primary';
  go.textContent = BIRTH_GO;
  const picks = document.createElement('div');
  picks.className = 'picks';
  const status = paragraph('', 'note');
  const other = document.createElement('button');
  other.type = 'button';
  other.className = 'text';
  other.textContent = BIRTH_OTHER;
  other.hidden = savedBirth === null;
  form.append(
    labeled(BIRTH_DATE, date),
    labeled(BIRTH_TIME, time),
    labeled(BIRTH_PLACE, place),
    paragraph(BIRTH_TIME_HINT, 'note'),
    go,
    picks,
    status,
    other,
  );

  const choose = (hit: BirthPlace): void => {
    savedBirth = { date: date.value, time: time.value, place: hit };
    localStorage.setItem(BIRTH_KEY, JSON.stringify(savedBirth));
    place.value = hit.label;
    picks.replaceChildren();
    status.textContent = '';
    other.hidden = false;
    natal = chartFrom(savedBirth);
    render();
  };

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    picks.replaceChildren();
    status.textContent = '';
    go.disabled = true;
    void findPlaces(place.value)
      .then((found) => {
        if (found.length === 0) {
          status.textContent = BIRTH_MISS;
          return;
        }
        if (found.length === 1) {
          choose(found[0]);
          return;
        }
        status.textContent = BIRTH_PICK;
        for (const hit of found) {
          const button = document.createElement('button');
          button.type = 'button';
          button.className = 'pick';
          button.textContent = hit.label;
          button.addEventListener('click', () => choose(hit));
          picks.append(button);
        }
      })
      .catch((err: unknown) => {
        status.textContent = err instanceof Error && err.message ? err.message : BIRTH_MISS;
      })
      .finally(() => {
        go.disabled = false;
      });
  });

  other.addEventListener('click', () => {
    savedBirth = null;
    natal = null;
    localStorage.removeItem(BIRTH_KEY);
    date.value = '';
    time.value = '';
    place.value = '';
    picks.replaceChildren();
    status.textContent = '';
    other.hidden = true;
    render();
  });

  return form;
}

mount();
