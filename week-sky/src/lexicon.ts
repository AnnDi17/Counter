export type BodyId =
  | 'Sun'
  | 'Moon'
  | 'Mercury'
  | 'Venus'
  | 'Mars'
  | 'Jupiter'
  | 'Saturn'
  | 'Uranus'
  | 'Neptune'
  | 'Pluto';

export interface BodyRecord {
  id: BodyId;
  name: string;
  phrases: readonly string[];
}

export const BODY_ORDER: readonly BodyId[] = [
  'Sun',
  'Moon',
  'Mercury',
  'Venus',
  'Mars',
  'Jupiter',
  'Saturn',
  'Uranus',
  'Neptune',
  'Pluto',
];

export const STATION_BODIES: readonly BodyId[] = [
  'Mercury',
  'Venus',
  'Mars',
  'Jupiter',
  'Saturn',
  'Uranus',
  'Neptune',
  'Pluto',
];

export const BODIES: Record<BodyId, BodyRecord> = {
  Sun: {
    id: 'Sun',
    name: 'Солнце',
    phrases: [
      'греет и в некоторой степени сушит, Птолемей I.4',
      'и благотворная, и вредоносная сила, смотря по связи с другими, Птолемей I.5',
    ],
  },
  Moon: {
    id: 'Moon',
    name: 'Луна',
    phrases: [
      'главным образом увлажняет и умеренно греет светом, полученным от Солнца, Птолемей I.4',
      'в числе благотворных, Птолемей I.5',
    ],
  },
  Mercury: {
    id: 'Mercury',
    name: 'Меркурий',
    phrases: [
      'то сушит, то увлажняет и быстро меняется, Птолемей I.4',
      'обе силы и присоединяется к той планете, с которой связан, Птолемей I.5',
    ],
  },
  Venus: {
    id: 'Venus',
    name: 'Венера',
    phrases: [
      'умеренно греет и главным образом увлажняет, Птолемей I.4',
      'благотворная, Птолемей I.5',
    ],
  },
  Mars: {
    id: 'Mars',
    name: 'Марс',
    phrases: [
      'главным образом сушит и жжёт, Птолемей I.4',
      'вредоносен избытком сухости, Птолемей I.5',
    ],
  },
  Jupiter: {
    id: 'Jupiter',
    name: 'Юпитер',
    phrases: [
      'умеренный, греет и увлажняет, тепло сильнее, Птолемей I.4',
      'благотворный, Птолемей I.5',
    ],
  },
  Saturn: {
    id: 'Saturn',
    name: 'Сатурн',
    phrases: [
      'главным образом холодит и умеренно сушит, Птолемей I.4',
      'вредоносен избытком холода, Птолемей I.5',
    ],
  },
  Uranus: { id: 'Uranus', name: 'Уран', phrases: [] },
  Neptune: { id: 'Neptune', name: 'Нептун', phrases: [] },
  Pluto: { id: 'Pluto', name: 'Плутон', phrases: [] },
};

export const SIGN_NAMES = [
  'Овен',
  'Телец',
  'Близнецы',
  'Рак',
  'Лев',
  'Дева',
  'Весы',
  'Скорпион',
  'Стрелец',
  'Козерог',
  'Водолей',
  'Рыбы',
] as const;

export interface SignRecord {
  name: (typeof SIGN_NAMES)[number];
  element: string;
  triangle: string;
  cross: string;
  equinoxOrSolstice: string | null;
  domicileBody: BodyId;
}

const FIRE = 'огненный, горячий и сухой, Лилли XVI';
const EARTH = 'земной, сухой и холодный, Лилли XVI';
const AIR = 'воздушный, горячий и влажный, Лилли XVI';
const WATER = 'водный, холодный и влажный, Лилли XVI';

const TRI_FIRE = 'треугольник: днём Солнце, ночью Юпитер, Птолемей I.18';
const TRI_EARTH = 'треугольник: ночью Луна, днём Венера, Птолемей I.18';
const TRI_AIR = 'треугольник: днём Сатурн, ночью Меркурий, Птолемей I.18';
const TRI_WATER = 'треугольник: Марс, ночью Луна и днём Венера, Птолемей I.18';

const CARDINAL = 'кардинальный, Лилли XVI';
const FIXED = 'фиксированный, Лилли XVI';
const MUTABLE = 'мутабельный, Лилли XVI';

const EQUINOX = 'равноденственный, Птолемей I.11';
const SOLSTICE = 'солнцестоянный, Птолемей I.11';

export const SIGNS: readonly SignRecord[] = [
  { name: 'Овен', element: FIRE, triangle: TRI_FIRE, cross: CARDINAL, equinoxOrSolstice: EQUINOX, domicileBody: 'Mars' },
  { name: 'Телец', element: EARTH, triangle: TRI_EARTH, cross: FIXED, equinoxOrSolstice: null, domicileBody: 'Venus' },
  { name: 'Близнецы', element: AIR, triangle: TRI_AIR, cross: MUTABLE, equinoxOrSolstice: null, domicileBody: 'Mercury' },
  { name: 'Рак', element: WATER, triangle: TRI_WATER, cross: CARDINAL, equinoxOrSolstice: SOLSTICE, domicileBody: 'Moon' },
  { name: 'Лев', element: FIRE, triangle: TRI_FIRE, cross: FIXED, equinoxOrSolstice: null, domicileBody: 'Sun' },
  { name: 'Дева', element: EARTH, triangle: TRI_EARTH, cross: MUTABLE, equinoxOrSolstice: null, domicileBody: 'Mercury' },
  { name: 'Весы', element: AIR, triangle: TRI_AIR, cross: CARDINAL, equinoxOrSolstice: EQUINOX, domicileBody: 'Venus' },
  { name: 'Скорпион', element: WATER, triangle: TRI_WATER, cross: FIXED, equinoxOrSolstice: null, domicileBody: 'Mars' },
  { name: 'Стрелец', element: FIRE, triangle: TRI_FIRE, cross: MUTABLE, equinoxOrSolstice: null, domicileBody: 'Jupiter' },
  { name: 'Козерог', element: EARTH, triangle: TRI_EARTH, cross: CARDINAL, equinoxOrSolstice: SOLSTICE, domicileBody: 'Saturn' },
  { name: 'Водолей', element: AIR, triangle: TRI_AIR, cross: FIXED, equinoxOrSolstice: null, domicileBody: 'Saturn' },
  { name: 'Рыбы', element: WATER, triangle: TRI_WATER, cross: MUTABLE, equinoxOrSolstice: null, domicileBody: 'Jupiter' },
];

export const TITLE = 'Недельное небо';
export const DISCLAIMER =
  'Расчёт показывает положение светил и планет; фраза рядом — традиционное соответствие из названного текста, а не предсказание события; без времени и места рождения личного гороскопа нет.';
export const WEEK_NOTE = 'Неделя — гражданская граница, понедельник 00:00 по часам Москвы.';
export const WEEK_EXCLUSIVE = 'Следующий понедельник 00:00 не входит.';
export const ACCURACY =
  'Точность положений: Astronomy Engine, в пределах ±1 угловой минуты по README библиотеки. На экране градусы и угловые минуты, без секунд дуги. Время события — до минуты.';
export const ROOT_TOLERANCE = 'Момент корня ищется с допуском 1 с.';

export const PREV_WEEK = 'Предыдущая неделя';
export const NEXT_WEEK = 'Следующая неделя';
export const SIGN_WORD = 'Знак';
export const SIGN_UNSELECTED = 'знак не выбран';

export const COL_BODY = 'Тело';
export const COL_DEGREE = 'Градус в знаке';
export const COL_SIGN = 'Знак';
export const COL_DIRECTION = 'Направление долготы';
export const POSITIONS = 'Положения';

export const DIRECT = 'прямое';
export const RETROGRADE = 'попятное';

export const INGRESS_HEADING = 'Входы в знак';
export const ANGLE_HEADING = 'Точные углы';
export const PHASE_HEADING = 'Фазы Луны';
export const STATION_HEADING = 'Стояния';

export const INGRESS_EMPTY = 'входов в знак нет';
export const ANGLE_EMPTY = 'точных углов нет';
export const PHASE_EMPTY = 'фаз Луны нет';
export const STATION_EMPTY = 'стояний нет';

export const INGRESS_WORD = 'вход в';

export const ASPECT_CONJUNCTION = 'соединение';
export const ASPECT_SEXTILE = 'секстиль';
export const ASPECT_QUADRATURE = 'квадратура';
export const ASPECT_TRINE = 'трин';
export const ASPECT_OPPOSITION = 'оппозиция';

export const HARMONIC = 'гармоничный, Птолемей I.13';
export const DISHARMONIC = 'негармоничный, Птолемей I.13';
export const BODILY = 'телесное приложение, Птолемей I.24';
export const EQUALITY = 'равенство долгот';
export const DISTANCE = 'расстояние до точного угла';

export const PHASE_NAME = ['новолуние', 'первая четверть', 'полнолуние', 'третья четверть'] as const;
export const PHASE_QUALITY = [
  'влага, Птолемей I.8',
  'тепло, Птолемей I.8',
  'сухость, Птолемей I.8',
  'холод, Птолемей I.8',
] as const;

export const STATION_WORD = 'стояние';
export const SPEED_FALLS = 'скорость падает, Птолемей I.24';
export const SPEED_GROWS = 'скорость растёт, Птолемей I.24';

export const IN_SIGN = 'в знаке';
export const MONDAY_PLACES = 'положения на понедельник 00:00';
export const EVENTS_IN_SIGN = 'События в этих 30°';
export const EVENTS_IN_SIGN_EMPTY = 'событий в этих 30° нет';
export const DOMICILE_LINE = 'соответствие знаку, не событие недели, Птолемей I.17';
export const UNCONNECTED = 'через 1 или 5 знаков несвязанные, Птолемей I.16';

export type AspectKind = 'conjunction' | 'sextile' | 'quadrature' | 'trine' | 'opposition';

export const ASPECT_NAME: Record<AspectKind, string> = {
  conjunction: ASPECT_CONJUNCTION,
  sextile: ASPECT_SEXTILE,
  quadrature: ASPECT_QUADRATURE,
  trine: ASPECT_TRINE,
  opposition: ASPECT_OPPOSITION,
};

// README Astronomy Engine: положения в пределах ±1 угловой минуты.
// Широта меньше этого не отличает сторону эклиптики: у Солнца остаток меняет знак относительно JPL.
const LATITUDE_SIDE_DEG = 1 / 60;

export function bodilyApplicationLabel(lat1: number, lat2: number): string | null {
  if (Math.abs(lat1) <= LATITUDE_SIDE_DEG || Math.abs(lat2) <= LATITUDE_SIDE_DEG) return null;
  if (Math.sign(lat1) !== Math.sign(lat2)) return null;
  return BODILY;
}

export function aspectCaption(kind: AspectKind, lat1: number, lat2: number): string {
  if (kind === 'conjunction') {
    return bodilyApplicationLabel(lat1, lat2) ?? EQUALITY;
  }
  if (kind === 'sextile' || kind === 'trine') return HARMONIC;
  return DISHARMONIC;
}

export function screenStrings(): string[] {
  const lines: string[] = [
    TITLE,
    DISCLAIMER,
    WEEK_NOTE,
    WEEK_EXCLUSIVE,
    ACCURACY,
    ROOT_TOLERANCE,
    PREV_WEEK,
    NEXT_WEEK,
    SIGN_WORD,
    SIGN_UNSELECTED,
    COL_BODY,
    COL_DEGREE,
    COL_SIGN,
    COL_DIRECTION,
    POSITIONS,
    DIRECT,
    RETROGRADE,
    INGRESS_HEADING,
    ANGLE_HEADING,
    PHASE_HEADING,
    STATION_HEADING,
    INGRESS_EMPTY,
    ANGLE_EMPTY,
    PHASE_EMPTY,
    STATION_EMPTY,
    INGRESS_WORD,
    HARMONIC,
    DISHARMONIC,
    BODILY,
    EQUALITY,
    DISTANCE,
    STATION_WORD,
    SPEED_FALLS,
    SPEED_GROWS,
    IN_SIGN,
    MONDAY_PLACES,
    EVENTS_IN_SIGN,
    EVENTS_IN_SIGN_EMPTY,
    DOMICILE_LINE,
    UNCONNECTED,
  ];
  for (const body of Object.values(BODIES)) {
    lines.push(body.name, ...body.phrases);
  }
  for (const sign of SIGNS) {
    lines.push(sign.name, sign.element, sign.triangle, sign.cross);
    if (sign.equinoxOrSolstice) lines.push(sign.equinoxOrSolstice);
  }
  lines.push(...PHASE_NAME, ...PHASE_QUALITY, ...Object.values(ASPECT_NAME));
  return lines;
}
