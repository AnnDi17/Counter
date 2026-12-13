# Ревью кода экрана прогноза

## Scope

Коммит экрана `68ffb0b76be2ea8034d4da316fff6230ca9677bc` на ветке `cursor/week-design-d8b7`. Сравнение: `git diff 780ecf3..68ffb0b -- week-sky`.

В диффе шесть путей:

- `week-sky/index.html`
- `week-sky/src/main.ts`
- `week-sky/src/style.css`
- `week-sky/src/fonts/OFL.txt`
- `week-sky/src/fonts/golos-cyrillic.woff2`
- `week-sky/src/fonts/golos-latin.woff2`

`week-sky/src/forecast.ts` в дифф не входит. Текст прогноза не правился и в этом ревью не предлагается к правке.

Код экрана в этом проходе не менялся. `npm test` и мутации не запускались. Фраза автора, что `npm test` дал 12 прошедших, в вердикт не входит.

Строки ниже относятся к дереву коммита `68ffb0b`. Коммиты ветки после него в вердикт не входят.

## Evidence

Прочитаны целиком файлы коммита: `week-sky/index.html`, `week-sky/src/main.ts`, `week-sky/src/style.css`, `week-sky/src/fonts/OFL.txt`. Для контракта недели и подписей, которые экран только показывает, прочитаны `week-sky/src/clock.ts`, `week-sky/src/lexicon.ts` и сборка подписи дня в `week-sky/src/forecast.ts` (`dayLabel`, `rangeLabel`). `week-sky/test/` по строкам `main.ts`, `syncWeekUrl` и `week=` пуст: набор тестов этот экран не собирает.

Скрипт по тому же URL, что в `week-sky/index.html` (`https://telegram.org/js/telegram-web-app.js?65`), прочитан в местах `setViewportHeight`, `setSafeAreaInset`, `setContentSafeAreaInset`, `setThemeParams`, `setCssProperty`. На загрузке он вызывает `setViewportHeight()` и пишет `--tg-viewport-height` и `--tg-viewport-stable-height`. По событиям клиента пишет `--tg-safe-area-inset-*` и `--tg-content-safe-area-inset-*`. Поиск по `week-sky/src` и `week-sky/index.html` коммита: `--tg-viewport-stable-height`, `--tg-viewport-height` и `--tg-safe-area-inset-` отсутствуют. Есть только `--tg-content-safe-area-inset-*`.

Платформенные страницы, с которыми сверена вёрстка:

- `https://core.telegram.org/bots/webapps` — `viewportHeight` не используют, чтобы прибить низ; для этого указан `viewportStableHeight`. `safeAreaInset` — системный отступ, `contentSafeAreaInset` — отступ от интерфейса Telegram.
- `https://docs.telegram-mini-apps.com/platform/viewport` — на телефоне Mini App открывается в `BottomSheet` и по умолчанию в уменьшенной высоте; `web_app_expand` раскрывает лист.
- `https://docs.telegram-mini-apps.com/platform/events` — content safe area описана как подмножество safe area устройства.
- Пример чисел SDK на `https://docs.telegram-mini-apps.com/packages/tma-js-sdk/features/viewport`: `safeAreaInsets` низ 34 при верхе 0, `contentSafeAreaInsets` верх 46 при низе 0.

Отношения контраста посчитаны по относительной яркости sRGB (WCAG 2.x) из hex в `week-sky/src/style.css` и из цветов, которые названы ниже. Это не прогон тестов репозитория.

Отдельно от `npm test` вызваны `weekContaining`, `mondayKey`, `mondayFromKey` и `addWeeks` для `2026-12-13T15:00:00+03:00`. Кадры `docs/week-forecast/frames/phone-light.png`, `phone-light-bottom.png`, `phone-dark.png`, `wide-1280.png` смотрелись как снимки обычного окна, не как клиент Telegram.

## Findings

### P0

Дефектов этого уровня нет.

### P1

#### 1. «Следующая» стоит на низе `100dvh`, а видимая высота Mini App туда не входит

Уверенность 90.

На ширине до 960px лист занимает динамический viewport, документ не прокручивается, кнопка «Следующая» — третья строка сетки:

```125:138:week-sky/src/style.css
.sheet {
  display: grid;
  grid-template-rows: auto minmax(0, 1fr) auto;
  width: min(40rem, 100%);
  height: 100%;
  height: 100dvh;
  margin: 0 auto;
}

html,
body {
  height: 100%;
  overflow: hidden;
}
```

Док — `week-sky/src/style.css:313-322`, кнопка собирается в `week-sky/src/main.ts:261-267`.

Страница Mini Apps пишет, что видна может быть только верхняя часть, а нижняя остаётся за экраном, и что низ интерфейса привязывают к `viewportStableHeight`. Скрипт, который страница уже подключает, кладёт эту высоту в `--tg-viewport-stable-height` и обновляет её на `viewport_changed`. Стили и `main.ts` переменную не читают. Подписки на `viewportChanged` нет.

Пока лист короче CSS-viewport, низ сетки вместе с «Следующая» остаётся за экраном. Докрутить страницу до кнопки нельзя: у `html` и `body` стоит `overflow: hidden`. `bootTelegram` в конце `mount` вызывает `expand()` (`week-sky/src/main.ts:38-43`, вызов на строке 296). Это запрос клиенту. Вёрстка за новой стабильной высотой не следует: жест, который снова уменьшает лист, и старт в уменьшенном `BottomSheet` оставляют кнопку в отрезанной части.

Маска края колонки (`fitReadingEdge`, `week-sky/src/main.ts:207-228` и слушатели на строках 289-291) пересчитывается от прокрутки колонки, `resize` и `document.fonts.ready`. Смены видимой высоты Mini App в этом списке нет.

Кадры телефона в `docs/week-forecast/frames/` сняты окном, в котором `100dvh` равен окну. На них кнопка видна. Клиент Telegram они не показывают.

Как чинить. На ширине до 960px задать высоту `.sheet` как `var(--tg-viewport-stable-height, 100dvh)`. Правило `min-width: 960px` уже ставит `html, body { overflow: auto }` и `.sheet { height: auto }` (`week-sky/src/style.css:435-454`). Его не трогать ради этого дефекта.

#### 2. Системный safe area не попадает в отступ, а с 960px отступ снимается

Уверенность 90.

Отступы экрана:

```34:37:week-sky/src/style.css
  --inset-top: var(--tg-content-safe-area-inset-top, env(safe-area-inset-top, 0px));
  --inset-right: var(--tg-content-safe-area-inset-right, env(safe-area-inset-right, 0px));
  --inset-bottom: var(--tg-content-safe-area-inset-bottom, env(safe-area-inset-bottom, 0px));
  --inset-left: var(--tg-content-safe-area-inset-left, env(safe-area-inset-left, 0px));
```

В формуле только content safe area. `--tg-safe-area-inset-*` нет. Запасной `env(safe-area-inset-*)` используется, только пока свойство не задано. Скрипт Telegram задаёт content inset явно, в том числе `0px`. Заданный `0px` запасной `env()` не включает.

Пример SDK: низ safe area устройства 34 при верхнем 0, верх content safe area 46 при нижнем 0. Для этих чисел низ дока получает `calc(12px + 0px)` (`week-sky/src/style.css:319`). Двенадцать пикселей не выводят кнопку из зоны индикатора жеста. В `week-sky/index.html:5` при этом стоит `viewport-fit=cover`, то есть страница просит рисовать контент в системном отступе.

С `min-width: 960px` те же отступы заменены постоянными и в формулу больше не входят: `.plate` получает `padding: 22px 22px 18px` (`week-sky/src/style.css:462-464`), `.column` — `padding: 6px 0 0` (`:473-482`), `.dock` — `padding: 0` (`:489-494`).

Как чинить. На каждую сторону брать и системный inset, и content inset. При формулировке «content safe area — подмножество safe area» для примера 34 и 0 достаточно `max` этих двух величин; `env(safe-area-inset-*)` оставить запасом, пока переменная Telegram не задана. В правилах `min-width: 960px` не заменять этот отступ голым padding.

### P2

#### 3. Кольцо фокуса и выделение следуют схеме ОС, поверхность чтения — теме Telegram

Уверенность 90.

`--ring` и `--selection` меняются только в `prefers-color-scheme` (`week-sky/src/style.css:26-27` и `:41-49`). `--read-bg` и `--read-ink` сначала берут `--tg-theme-bg-color` и `--tg-theme-text-color` (`:29-30`). Скрипт Telegram пишет `--tg-color-scheme` из яркости фона. Свойство `color-scheme` на странице остаётся на медиазапросе ОС.

Обводка `:focus-visible` у `button` и `summary` — `var(--ring)` (`week-sky/src/style.css:379-385`). Белый контур принудительно стоит у кнопок и ссылок таблички и у «К чтению» (`:387-391`). «Предыдущая», указатель дней и ссылка пропуска на эмали `#0e3d68` остаются видны: белый на этой эмали 11.13:1.

«Следующая» лежит в `.dock`, не в `.plate`. Её кольцо и кольцо `summary` сидят на `--read-bg`.

- Светлая схема ОС и тёмный фон Telegram: `#0e3d68` на `#212121` — 1.45:1.
- Тёмная схема ОС и светлый фон Telegram: `#e8eef3` на `#ffffff` — 1.17:1.

Для нетекстового индикатора порог 3:1. В обеих развилках кольцо главной кнопки и `summary` его не достигает. Когда схема ОС и тема Telegram совпадают, кольцо на местном фоне проходит: `#0e3d68` на `#f7f9f8` — 10.53:1, `#e8eef3` на `#12181d` — 15.29:1.

`::selection` (`week-sky/src/style.css:79-82`) красит фон в `--selection`, а текст в `--read-ink`.

- Белый текст Telegram на `#d5e6f3` — 1.28:1.
- Чёрный текст Telegram на `#1d4d78` — 2.39:1.
- Совпадение схем: `#152029` на `#d5e6f3` — 12.94:1, `#e8eef3` на `#1d4d78` — 7.53:1.

Как чинить. `--ring`, `--selection` и `color-scheme` вести от той же темы, что `--read-bg` и `--read-ink`. Кольцо на доке держать не ниже 3:1 к `--read-bg`. Фон выделения держать не ниже 4.5:1 к `--read-ink`.

#### 4. Цвет «Следующая» из темы Telegram не имеет пола 4.5:1

Уверенность 85.

Местные пары, когда переменных `--tg-theme-*` нет, порог проходят:

| Пара | Отношение |
| --- | --- |
| `#152029` на `#f7f9f8` | 15.63:1 |
| `#3c5160` на `#f7f9f8` | 7.83:1 |
| `#ffffff` на `#0e3d68` | 11.13:1 |
| `#e8eef3` на `#12181d` | 15.29:1 |
| `#b7c5d1` на `#12181d` | 10.15:1 |

Линейка `#6a8292` на `#f7f9f8` — 3.80:1. Это граница дока, не текст.

Кнопка `.primary` берёт `--read-action` и `--read-action-ink` (`week-sky/src/style.css:32-33`, `:351-356`): сначала `--tg-theme-button-color` и `--tg-theme-button-text-color`. Размер подписи `1.0625rem` при весе 600. При корне 16px это 17px. Крупный текст начинается с 24px либо примерно с 18.7px жирного. Здесь порог обычного текста, 4.5:1.

Запас скрипта `telegram-web-app.js?65` для кнопки — `#2481cc` и `#ffffff`, 4.13:1. Светлый запас TelegramUI `#007AFF` / `#ffffff` — 4.02:1. Опубликованный тёмный пример `#5288c1` / `#ffffff` — 3.72:1. `#2990ff` / `#ffffff` — 3.22:1.

`.day-date` (1rem), `.when` и `.note` (0.9375rem) красятся в `--read-muted`, то есть в `--tg-theme-hint-color`. Опубликованная пара `#708499` на `#17212b` — 4.23:1. Местные `#3c5160` и `#b7c5d1` порог проходят. После прихода переменной клиента пола нет.

«Предыдущая» остаётся белой на эмали таблички и тему кнопки не берёт. Это 11.13:1.

Как чинить. Для `button.primary` оставить пару эмали либо не подставлять клиентскую пару ниже 4.5:1. Тот же пол поставить на hint-текст этих размеров.

### P3

Дефектов этого уровня нет.

## Completeness

Собрано и по прочитанному коду держится:

- Страница — Mini App: в `head` скрипт `telegram-web-app.js?65`, `bootTelegram` вызывает `ready()` и `expand()`, если `window.Telegram.WebApp` есть. `defer` стоит перед модулем в том же документе; при порядке отложенных скриптов объект уже есть к концу `mount`. Отдельного дефекта порядка по этому дереву нет.
- Неделя — понедельник 00:00 `Europe/Moscow`. `clock.ts` этим коммитом не менялся. Для `2026-12-13T15:00:00+03:00` ключ начала `2026-12-07`, ключ конца `2026-12-14`, `addWeeks` на +1 даёт `2026-12-14`, на −1 даёт `2026-11-30`. `mondayFromKey('2026-12-13')` возвращает `null`: в адресе остаётся понедельник текущей недели, не воскресенье.
- `syncWeekUrl` пишет `?week=` через `mondayKey` и `history.replaceState`. Остальной URL, включая hash, сохраняется. `shiftWeek` вызывает `syncWeekUrl` и для −1, и для +1 (`week-sky/src/main.ts:72-78`, `:196-205`). Поломки адреса недели в диффе нет.
- Кнопка с классом `primary` одна, текст `NEXT_WEEK` («Следующая»). «Предыдущая» — `button.quiet`, без `disabled`, в табличке на узком и на широком окне.
- Светлая и тёмная схемы для местного запаса есть: `--wall`, `--ink`, `--muted` в `:root` и в `prefers-color-scheme: dark`. Поверхность чтения и кнопка при наличии темы Telegram берут `--tg-theme-*`. Табличка в обеих схемах остаётся `#0e3d68`; белый на ней 11.13:1.
- Цели касания в CSS: `button` не ниже 48px по высоте, `button.quiet` не уже 44px, `summary` не ниже 44px, ссылка дня не ниже 44px и в сетке растягивается на ячейку, «К чтению» в фокусе не ниже 44px. Меньше 44px у этих контролов в таблице стилей нет. Живой webview не измерялся.
- `forecast.ts` не в диффе. Строки дня по-прежнему попадают в узлы через `textContent`. Подпись дня режется по `', '` для вёрстки, обе части остаются на экране. Слово «сегодня» добавляется меткой интерфейса. Для недели с понедельника `2026-12-07` шаг `24h` даёт воскресенье `2026-12-13` на индексе 6; отметка «сегодня» для этого дня с ключом Москвы совпадает.
- Слушатели `matchMedia`, `scroll`, `resize` и `document.fonts.ready` вешаются один раз в `mount`. `mount` вызывается один раз. Растущего удержания узлов нет.
- Маска колонки прячет строку, которая пересекает край видимой области, не больше 72px; верхний край включается при `scrollTop > 2`. Это не утечка и не обрыв адреса. На кадре низа в обычном окне примечания видны над кнопкой.

Пробел покрытия. `npm test` здесь не запускался. Слова автора о 12 прошедших не проверялись. `week-sky/test/` экран `main.ts` не импортирует, поэтому зелёный прогон этого набора находки P1 не видит.

## Verdict

`request_changes`

Блокирующие находки — P0 и P1. Их две, обе P1: низ «Следующая» не следует видимой высоте Mini App, системный safe area не входит в отступ. P2 вердикт не блокируют: местные пары текста порог 4.5:1 проходят, провал кольца и клиентской кнопки возникает, когда цвет берётся из темы Telegram или из схемы ОС отдельно от этой темы.
