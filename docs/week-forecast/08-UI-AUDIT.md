# Аудит текущего экрана

Находок: 4 высоких, 10 средних, 10 низких.

## Область и коммит

`git rev-parse HEAD` на ветке `cursor/week-design-d8b7`: `f9a6a144e5a9edd9589bb6769cc58f7c2b92d123`. Сообщение этого коммита: «Записать, как Mini App отдаёт тему и колонку.» Файлы экрана `week-sky` в этом дереве совпадают с `883a343ff6dcd9850b5dbb1d974161f45756006e` («Поставить скиллы дизайна и проверки интерфейса. (#9)»): разница `week-sky` между этими двумя коммитами пустая. Коммиты `8bfb965` и `f9a6a14` добавляют только `docs/week-forecast/07-JOURNEY.md` и `docs/week-forecast/06-DESIGN-RESEARCH.md`. Строки ниже относятся к `week-sky` этого HEAD.

Экран — одна страница `week-sky`. Корень — `week-sky/index.html`. Разметка собирается в `week-sky/src/main.ts`, оформление — в `week-sky/src/style.css`. На экране гражданская неделя: заголовок, диапазон дат, две кнопки, вводка, семь дней, раскрытие «Положения в понедельник», две сноски. Это сгруппированный список: фон `#efeff3` / `#000000`, карточка с `border-radius: 12px`, шрифт `system-ui`.

В `week-sky/index.html`, `week-sky/src/main.ts`, `week-sky/src/style.css` и остальных файлах `week-sky/src` строки `Cormorant` нет.

Для строк, которые эти три файла выводят на экран, дополнительно прочитаны `week-sky/src/lexicon.ts`, `week-sky/src/forecast.ts`, `week-sky/src/format.ts`, `week-sky/src/clock.ts`.

Правила взяты из локальных файлов, без сети:

- `.agents/skills/web-design-guidelines/SKILL.md` и `references/command.md`. В месте `$ARGUMENTS` смотрелись `week-sky/index.html`, `week-sky/src/main.ts`, `week-sky/src/style.css`.
- `.agents/skills/mobile-native/SKILL.md`.
- `.agents/skills/emil-design-eng/SKILL.md`, только нажатие, наведение и движение, которые есть на этом экране.
- `.agents/skills/ui-ux-pro-max/SKILL.md`, `references/quick-reference.md` (§1–§3) и `references/pro-rules.md`. Запускались только две команды ниже. `--design-system` не запускался. Палитра и шрифт не выбирались.
- `.agents/skills/frontend-design/SKILL.md`, как наблюдение о уже написанном CSS.

Браузер, эмулятор и телефон не открывались. Набор тестов не запускался.

Отношения контраста ниже посчитаны по относительной яркости sRGB из WCAG 2.x, от запасных hex в `:root`. Переменные `--tg-theme-*` подставляются раньше запаса. Их пары не измерялись.

## Команды и ряды поиска

Каталог: `/agent/repos/Counter/.agents/skills/ui-ux-pro-max`. Обе команды завершились с кодом 0 и вернули по 3 ряда из `ux-guidelines.csv`. Ряда про safe area среди них нет. Safe area ниже сверена с `mobile-native` и с разделом Safe Areas в `command.md`, не с рядом поиска.

```text
python3 scripts/search.py "touch target safe area" --domain ux
```

| Ряд | Category | Issue | Severity | Do | Don't | К чему свёлся |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Touch | Touch Target Size | High | Use 44pt on iOS and 48dp on Android; for web use the separate WCAG Target Size rule | Treat one unit or minimum as universal across platforms | Проходит. См. «Что проходит». |
| 2 | Touch | Touch Spacing | Medium | Minimum 8px gap between touch targets | Tightly packed clickable elements | Проходит. `week-sky/src/style.css:67`, `gap: 8px`. |
| 3 | Accessibility | Focus Appearance | Medium | Use an indicator at least as large as a 2 CSS px perimeter with 3:1 state contrast | Present this enhanced AAA criterion as an AA requirement or use a thin low-contrast outline | Проходит для `button:focus-visible`. Это AAA, отдельно от провала AA у текста. |

```text
python3 scripts/search.py "viewport height mobile" --domain ux
```

| Ряд | Category | Issue | Severity | Do | Don't | К чему свёлся |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Responsive | Viewport Meta | High | Use width=device-width initial-scale=1 | Missing or incorrect viewport | Проходит. `week-sky/index.html:5`. |
| 2 | Layout | Viewport Units | Medium | Use dvh or account for mobile browser chrome | Use 100vh for full-screen mobile layouts | Проходит. Единиц `vh` / `dvh` / `svh` в CSS нет. |
| 3 | Typography | Line Height | Medium | Use 1.5-1.75 for body text | Cramped or excessive line height | Находка M6. У тела `1.45`, у сноски `1.4`. Плохой пример ряда — `line-height: 1`. |

## Находки

### H1. Высокая. Светлый вторичный текст ниже 4.5:1

`week-sky/src/style.css:5`
`week-sky/src/style.css:50`
`week-sky/src/style.css:99`
`week-sky/src/style.css:137`
`week-sky/src/style.css:155`
`week-sky/src/style.css:180`
`week-sky/src/style.css:186`

Правило: quick-reference §1 `color-contrast` и §6 `color-accessible-pairs`. Обычный текст не ниже 4.5:1. Порог 3:1 относится к крупному тексту: от 24px либо от около 18.7px при жирном начертании. В pro-rules тот же порог 4.5:1 для вторичного текста на светлой поверхности.

Код: `--muted: #8e8e93` — запас для `--tg-theme-hint-color` и `--tg-theme-section-header-text-color`. Этот запас получают `h1.title` (0.82rem, вес 600), `.kicker` (0.82rem, вес 600), `.day-date` (0.82rem), `.when` и `.note` (0.78rem), `li` (0.92rem). При корне 16px это 13.12px, 12.48px и 14.72px. Крупным текстом эти размеры не являются.

На фоне страницы `#efeff3` (заголовок, кикеры, сноски) отношение 2.84:1. На белой карточке `#ffffff` (дата дня, «Точный миг», пункты положений) отношение 3.26:1.

Тот же запас в тёмной схеме, `--muted: #98989d` (`week-sky/src/style.css:18`), проходит: 7.31:1 на `#000000` и 5.93:1 на `#1c1c1e`. Основной текст `#000000` / `#ffffff` на фонах страницы и карточки проходит в обеих схемах (от 17.01:1).

### H2. Высокая. Подпись основной кнопки ниже 4.5:1

`week-sky/src/style.css:7`
`week-sky/src/style.css:21`
`week-sky/src/style.css:75`
`week-sky/src/style.css:80`

Правило: то же `color-contrast`, порог 4.5:1 для обычного текста.

Код: `button.primary` берёт `--tg-theme-button-text-color` / `--tg-theme-button-color` с запасом `#ffffff` на `#007aff` в светлой схеме и `#ffffff` на `#0a84ff` в тёмной. Размер подписи `0.95rem` при весе 600, около 15.2px. Это обычный текст.

`#ffffff` на `#007aff`: 4.02:1. `#ffffff` на `#0a84ff`: 3.65:1.

Тихая кнопка в эту пару не входит. Её запас — чернила на белом (21:1) и белый на `#1c1c1e` (17.01:1).

### H3. Высокая. Подсветка касания не задана

`week-sky/src/style.css:27`

Правило: mobile-native, серая или синяя вспышка касания. Свойство `-webkit-tap-highlight-color: transparent` задаётся на `html` один раз. В `command.md`, раздел Touch & Interaction, то же свойство задаётся намеренно.

Код: в `style.css` нет `-webkit-tap-highlight-color`. Правило `body` задаёт поле, фон, цвет и шрифт.

Проверка свойства: verified-from-code. Сама вспышка в вебвью: needs-a-device.

### H4. Высокая. Отступы safe area не закрывают правила для телефона

`week-sky/index.html:5`
`week-sky/src/style.css:38`
`week-sky/src/style.css:39`
`week-sky/src/style.css:40`
`week-sky/src/style.css:41`

Правило: mobile-native §7. Для края экрана нужны `viewport-fit=cover` и `env(safe-area-inset-*)`. Без мета-тега `env()` равен 0. В `command.md`, Safe Areas, полноширинный экран использует `env(safe-area-inset-*)`. quick-reference §2 `safe-area-awareness`: цели касания не сидят под вырезом, Dynamic Island и полосой жеста. Ряд поиска этого не покрыл.

Код: viewport записан как `width=device-width, initial-scale=1`. В нём нет `viewport-fit=cover`. У `.stack` верх и низ считаются как `var(--tg-content-safe-area-inset-top, 0px) + 12px` и `var(--tg-content-safe-area-inset-bottom, 0px) + 28px`. Слева и справа стоят 16px. В файле нет `env(safe-area-inset-*)`, нет `--tg-safe-area-inset-*` и нет боковых content-inset.

`main.ts` не читает `safeAreaInset` и не подписывается на `safeAreaChanged` / `contentSafeAreaChanged`. `bootTelegram()` вызывает `expand()` после первой отрисовки (`week-sky/src/main.ts:34` и `:184`).

Наличие этих объявлений: verified-from-code. Уходит ли заголовок или кнопки под шапку Telegram, вырез или домашний индикатор: needs-a-device.

### M1. Средняя. Нет `touch-action: manipulation`

`week-sky/src/style.css:71`
`week-sky/src/style.css:167`

Правило: mobile-native §5 и `command.md`, Touch & Interaction. У `button`, ссылки и роли кнопки задаётся `touch-action: manipulation`, чтобы жест не ждал второй тап. quick-reference §2 `tap-delay` говорит то же.

Код: правила `button` и `summary` это свойство не задают. Viewport при этом уже содержит `width=device-width` (`week-sky/index.html:5`), то есть условие, при котором часть браузеров сама снимает паузу 300ms.

Отсутствие свойства: verified-from-code. Ощущение задержки касания: needs-a-device.

### M2. Средняя. Текст кнопок и `summary` можно выделить долгим нажатием

`week-sky/src/style.css:71`
`week-sky/src/style.css:167`

Правило: mobile-native §8. У `button` и `[role="button"]` задаются `user-select: none`, `-webkit-user-select: none` и для контролов-ссылок `-webkit-touch-callout: none`. На `body` этого свойства быть не должно.

Код: у `button` и `summary` этих трёх свойств нет. У `body` `user-select` тоже нет, поэтому абзацы прогноза остаются выделяемыми.

Отсутствие свойств на контролах: verified-from-code. Системное меню долгого нажатия: needs-a-device.

### M3. Средняя. Нет `theme-color`

`week-sky/index.html:5`
`week-sky/src/style.css:10`
`week-sky/src/style.css:23`

Правило: mobile-native §10. Отдельное значение `theme-color` на светлую и на тёмную схему, по цвету верхнего края страницы. В `command.md`, Dark Mode & Theming, `<meta name="theme-color">` совпадает с фоном страницы. `color-scheme` на корне для тёмной схемы задаётся отдельно и здесь уже есть.

Код: в `head` одна мета viewport, заголовок документа и скрипт Telegram. Меты `theme-color` нет. `color-scheme: light` стоит на `:root`, `color-scheme: dark` — внутри `prefers-color-scheme: dark`. Верхний фон страницы — `var(--tg-theme-secondary-bg-color, var(--bg))`, запас `#efeff3` и `#000000` (`week-sky/src/style.css:2`, `:15`, `:29`).

Отсутствие меты: verified-from-code. Цвет строки состояния: needs-a-device.

### M4. Средняя. У кнопок и `summary` нет состояния наведения

`week-sky/src/style.css:71`
`week-sky/src/style.css:167`

Правило: `command.md`, Hover & Interactive States. У кнопок и ссылок есть видимый hover, и состояние hover / active / focus заметнее покоя. mobile-native §1 и emil требуют другое ограничение: если `:hover` есть, он живёт внутри `@media (hover: hover) and (pointer: fine)`.

Код: селектора `:hover` в `style.css` нет. Медиазапроса `(hover: hover)` нет. Залипание авторского hover после касания из этой таблицы стилей не следует: стиля, который мог бы залипнуть, нет. Для мыши отдельной смены вида при наведении тоже нет. Фокус кнопки рисуется (`:94`), нажатие кнопки меняет непрозрачность (`:90`). У `summary` нет ни hover, ни active, ни своего `:focus-visible`.

### M5. Средняя. Отклик нажатия не совпадает с правилом scale и длительности

`week-sky/src/style.css:90`
`week-sky/src/style.css:167`

Правило: emil, «Buttons must feel responsive». На `:active` у нажимаемого элемента `transform: scale(0.97)` в диапазоне около 0.95–0.98, переход `transform` 100–160ms, кривая ease-out. В тексте скилла дан пример `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)`. mobile-native §5 описывает тот же масштаб и переход около 100ms, плюс `:active` у каждого нажимаемого элемента. quick-reference §7 `scale-feedback` и `state-transition` описывают масштаб и плавную смену состояния. Раздел press-feedback там же принимает ripple, подсветку или слой состояния. pro-rules называют opacity допустимым видом отклика в пределах 80–150ms и просят не сдвигать вёрстку.

Код кнопок:

```css
button:active {
  opacity: 0.72;
}
```

Свойства `transition` у `button` нет. `transform` нет. Смена непрозрачности происходит сразу. Границы кнопки из-за opacity не двигаются. Смена недели в `week-sky/src/main.ts:173` тоже без анимации: для частого действия emil как раз оставляет мгновенный отклик, это отмечено в проходящих пунктах. Расхождение здесь только у `:active`.

Код `summary`: блок задаёт `min-height`, `padding`, `cursor` и `font-weight`. Селектора `summary:active` нет.

Авторский `:active`: verified-from-code. Как это ощущается пальцем: needs-a-device.

### M6. Средняя. Межстрочный интервал тела ниже ряда 1.5–1.75

`week-sky/src/style.css:31`
`week-sky/src/style.css:190`

Правило: ряд «Line Height» второй команды. Do: 1.5–1.75 для текста тела. Don't: тесный или чрезмерный интервал. Severity ряда: Medium. Плохой пример ряда — `line-height: 1`. Тот же диапазон есть в quick-reference §6 `line-height`.

Код: `body` задаёт `font: 16px/1.45 system-ui, -apple-system, "Segoe UI", sans-serif`. Абзацы вводки и дней наследуют 1.45. `.note` задаёт `line-height: 1.4`.

У кнопки в том же файле (`:75`) шрифт записан как `600 0.95rem/1`. Это одна строка подписи. Ряд говорит о тексте тела, поэтому межстрочный интервал кнопки в эту находку не входит.

### M7. Средняя. Выбранная неделя не попадает в URL

`week-sky/src/main.ts:25`
`week-sky/src/main.ts:173`
`week-sky/src/main.ts:178`

Правило: `command.md`, Navigation & State. URL хранит состояние фильтров, вкладок, страниц и раскрытых панелей. Ссылки — элементы `a`, чтобы работали Cmd/Ctrl+click и средняя кнопка. Кнопка остаётся правильным элементом для действия.

Код: `weekStart` — переменная модуля. Обработчики `click` сдвигают её на неделю и вызывают `render()`. Записей в `history`, `location` и `search` нет. У кнопок нет `href`. После обновления страницы снова берётся неделя, в которую попадает `new Date()`.

### M8. Средняя. Смена недели и ошибка не объявляются

`week-sky/src/main.ts:144`
`week-sky/src/main.ts:145`
`week-sky/src/main.ts:157`
`week-sky/src/main.ts:170`

Правило: `command.md`, Accessibility. Асинхронные обновления (в примерах правила — тосты и валидация) имеют `aria-live="polite"`. quick-reference §1 `contextual-live-badge-updates`: смена статуса объявляется целиком, фокус при этом не прыгает. §8 `toast-accessibility` и `aria-live-errors` требуют вежливый live-регион или `role="alert"`.

Код: `#range` и `#out` создаются без `aria-live`, `role="status"` и `role="alert"`. Успешный `render()` пишет новый диапазон в `#range` и заменяет детей `#out`. Вызова `focus()` в файле нет, фокус остаётся на кнопке, которую нажали. Ошибка идёт тем же путём в `#out` (`:147`).

### M9. Средняя. Текст ошибки не говорит, что делать дальше

`week-sky/src/main.ts:54`
`week-sky/src/main.ts:147`

Правило: `command.md`, Content & Copy. Сообщение об ошибке включает следующий шаг. quick-reference §8 `error-clarity` и `error-recovery`: названы причина и способ починить. `aria-live-errors` относится и к M8.

Код: `errorText` возвращает `err.message`, а если это не `Error` — `String(err)`. `catch` подставляет эту строку единственным ребёнком `#out`. Диапазон в `#range` при ошибке не очищается: если падение случилось после успешной недели, на экране остаётся прежний диапазон. Кнопки недель остаются на странице, в тексте ошибки этого нет.

### M10. Средняя. Скрипт Telegram блокирует разбор документа

`week-sky/index.html:7`

Правило: quick-reference §3 `third-party-scripts`. Сторонний скрипт подключается через `async` или `defer`. В `command.md`, Performance, для доменов CDN и ресурсов указан `<link rel="preconnect">`.

Код: в `head` стоит обычный `<script src="https://telegram.org/js/telegram-web-app.js?65"></script>`. Атрибутов `async` и `defer` нет. `preconnect` на `telegram.org` нет. Модуль страницы подключён отдельно, в конце `body` (`week-sky/index.html:12`).

### L1. Низкая. Нет пропуска к содержанию и нет ориентира `main`

`week-sky/index.html:11`
`week-sky/src/main.ts:159`

Правило: `command.md`, Accessibility. Иерархия заголовков и ссылка пропуска к основному содержанию. Семантика (`button`, `a`, `label`, `main`) раньше ARIA. quick-reference §1 `skip-links`.

Код: тело — `div#app`. Переключатель недели — `div.nav` с двумя `button`. Элементов `main`, `nav` и ссылки пропуска нет. Иерархия заголовков при этом ровная: один `h1`, затем `h2` по дням. Кикеры «Как читать» и «По дням» — это `p.kicker` (`week-sky/src/main.ts:89`, `:96`).

### L2. Низкая. У заголовков нет `text-wrap: balance` или `text-pretty`

`week-sky/src/style.css:50`
`week-sky/src/style.css:131`

Правило: `command.md`, Typography. У заголовков `text-wrap: balance` или `text-pretty`. quick-reference §6 `heading-line-balance` описывает то же для коротких заголовков.

Код: `.title` задаёт цвет, размер, вес и `letter-spacing: 0.01em`. Правило `h2` задаёт размер, вес и `line-height: 1.2`. Свойства `text-wrap` в файле нет. Крупная строка диапазона — это `p.range`, не заголовок (`week-sky/src/style.css:57`).

### L3. Низкая. У чисел нет `tabular-nums`

`week-sky/src/style.css:155`
`week-sky/src/style.css:180`

Правило: `command.md`, Typography. `font-variant-numeric: tabular-nums` для колонок чисел и сравнений. quick-reference §6 `number-tabular`: табличные цифры для колонок, цен и времени.

Код: `.when` показывает хвост «Точный миг в ЧЧ:ММ». Время собирается в `week-sky/src/clock.ts:114` как `ЧЧ:ММ` с `padStart`. Пункты положений собираются в `week-sky/src/main.ts:129` из `formatDegMin` (`week-sky/src/format.ts:10`): градусы, знак `°`, минуты дуги. `font-variant-numeric` в CSS нет.

### L4. Низкая. Нет `overscroll-behavior` для точного указателя

`week-sky/src/style.css:27`

Правило: `command.md`, Touch & Interaction. Резинка страницы гасится так: `overscroll-behavior: none` на `html` внутри `@media (pointer: fine)`. Для грубого указателя страница оставляет поведение по умолчанию, включая pull-to-refresh. mobile-native §6 ставит `overscroll-behavior: none` на `html, body` у приложения со своим скроллом и прямо говорит снять это с корня, если страница — документ, где pull-to-refresh уместен. Внутренних скролл-контейнеров, шторок и модалок на экране нет, поэтому `overscroll-behavior: contain` из того же раздела не к чему применить.

Код: свойства `overscroll-behavior` нет ни на одном селекторе. Для грубого указателя это совпадает с оговоркой `command.md`. Для точного указателя оговорка про `@media (pointer: fine)` не выполнена.

Отсутствие свойства: verified-from-code. Перехват прокрутки и pull-to-refresh в вебвью Telegram: needs-a-device.

### L5. Низкая. Подписи кнопок не называют неделю

`week-sky/src/main.ts:165`
`week-sky/src/main.ts:169`
`week-sky/src/lexicon.ts:228`
`week-sky/src/lexicon.ts:229`

Правило: `command.md`, Content & Copy. Подпись кнопки называет действие конкретно. Пример правила: «Save API Key», а не «Continue».

Код: кнопки получают `PREV_WEEK` и `NEXT_WEEK`. Строки — «Предыдущая» и «Следующая». Рядом стоят `h1` «Прогноз на неделю» и абзац диапазона.

### L6. Низкая. У `button` нет `cursor: pointer`

`week-sky/src/style.css:71`
`week-sky/src/style.css:170`

Правило: quick-reference §2 `cursor-pointer`. У нажимаемых элементов задаётся указатель-палец.

Код: `cursor: pointer` стоит на `summary`. Правило `button` курсор не задаёт.

### L7. Низкая. Счётчик дней в тексте фазы записан словом

`week-sky/src/lexicon.ts:239`

Правило: `command.md`, Content & Copy. Счётчики пишутся цифрами. Пример правила: «8 deployments», не «eight».

Код: `PHASE_WINDOW` — «Смена занимает около трёх дней до фазы и около трёх дней после.» `forecast.ts` вставляет эту строку в фразы фазы, `main.ts` выводит их абзацами вводки и дня.

### L8. Низкая. Число и единица в сноске точности разделены обычным пробелом

`week-sky/src/lexicon.ts:225`
`week-sky/src/main.ts:145`

Правило: `command.md`, Typography. Между числом и единицей — неразрывный пробел. Примеры правила: `10&nbsp;MB`, `⌘&nbsp;K`.

Код: `ACCURACY` содержит «в пределах ±1 угловой минуты». Между `1` и «угловой» обычный пробел. Абзац создаётся через `textContent`, поэтому сущность `&nbsp;` в этой строке не используется.

### L9. Низкая. Латинские имена в сноске не помечены `translate="no"`

`week-sky/src/main.ts:145`
`week-sky/src/lexicon.ts:225`

Правило: `command.md`, Locale & i18n. Имена, кодовые токены и идентификаторы помечаются `translate="no"`.

Код: сноска точности содержит «Astronomy Engine» и «README». `paragraph()` ставит `textContent` и при необходимости `class`. Атрибут `translate` не ставится. `html` имеет `lang="ru"` (`week-sky/index.html:2`).

### L10. Низкая. Нет `-webkit-text-size-adjust`

`week-sky/src/style.css:27`

Правило: mobile-native, блок Baseline. На `html` вместе с подсветкой касания и overscroll указано `-webkit-text-size-adjust: 100%`, чтобы ландшафт не раздувал шрифт. Это пункт baseline скилла. В списке симптомов таблицы он стоит отдельно от десяти запрошенных проверок.

Код: свойства `-webkit-text-size-adjust` нет.

Отсутствие свойства: verified-from-code. Раздувание шрифта в ландшафте: needs-a-device.

## Что проходит

Контраст основного текста и тихой кнопки, тёмный вторичный текст, кольцо фокуса кнопок. Основной текст на фонах страницы и карточки: от 17.01:1 до 21:1. Тёмный `#98989d`: 7.31:1 и 5.93:1 (H1). Тихая кнопка: 21:1 и 17.01:1 (H2). `button:focus-visible` (`week-sky/src/style.css:94`) рисует `outline: 2px solid` и `outline-offset: 2px`. Цвет кольца — цвет кнопки. Кольцо лежит на фоне страницы: `#007aff` на `#efeff3` даёт 3.50:1, `#0a84ff` на `#000000` даёт 5.76:1. Оба выше 3:1 из ряда Focus Appearance. Ряд сам помечает критерий как AAA и просит не выдавать его за AA. `outline: none` в CSS нет. Псевдокласс — `:focus-visible`. У `summary` авторского кольца нет, и сброса `outline` тоже нет: остаётся кольцо браузера.

Ряд Touch Target Size. `button` и `summary` имеют `min-height: 44px` (`week-sky/src/style.css:73`, `:168`). Для веба ряд отсылает к порогу WCAG 24 CSS px и просит не переносить 48dp Android на все платформы сразу. Высота 44px этот веб-порог покрывает. Ширина двух кнопок — доля строки (`flex: 1 1 auto`) при `gap: 8px`. Ряд Touch Spacing: минимум 8px. Зазор равен этому минимуму. Других соседних целей касания на экране нет: дни — это `article`, не кнопки.

Ряд Viewport Meta. `week-sky/index.html:5`: `width=device-width, initial-scale=1`. В содержимом нет `user-scalable=no` и нет `maximum-scale=1`. Запрет масштаба из mobile-native, Hard Rule 4, и из антипаттернов `command.md` на этой странице не записан. Проверка меты: verified-from-code.

Ряд Viewport Units. В `style.css` нет `100vh`, `100dvh`, `100svh`, `min-height` на оболочке и нет прижатой к низу панели. Высота страницы идёт от содержания. Ошибка «`100vh` прячет низ под панелью браузера» в этом CSS не из чего возникнуть. Проверка единиц: verified-from-code.

Поля ввода. В трёх файлах экрана нет `input`, `textarea`, `select`. Правило зума iOS при шрифте поля ниже 16px не к чему применить: зумить поле нечем. Тело при этом 16px (`week-sky/src/style.css:31`). Проверка: verified-from-code.

Наведение. Авторского `:hover` нет, поэтому правило «закрыть hover медиазапросом» не нарушено отсутствием медиазапроса. Нарушение другого правила (видимый hover для мыши) записано как M4.

Клавиатура нативных контролов. Кнопки — `button type="button"` (`week-sky/src/main.ts:163`, `:167`). Раскрытие — `details` / `summary`. Отдельных `onKeyDown` на `div` нет. Клика по `div` или `span` нет.

Заголовки. Один `h1`, дальше `h2` дней, уровня между ними нет.

Живой документ без форм, картинок и медиа. Нет полей, поэтому нет проверки `autocomplete`, paste, подписи поля и `autoFocus`. Нет `img`, видео и GIF. Список дней фиксирован циклом из 7 (`week-sky/src/forecast.ts:296`). Положений десять, порог виртуализации `command.md` — больше 50. В `render()` нет `getBoundingClientRect`, `offsetHeight`, `offsetWidth`, `scrollTop`.

Даты и время экрана идут через `Intl`. Диапазон и даты дней: `Intl.DateTimeFormat('ru-RU')` в `week-sky/src/forecast.ts:47`. Части московских суток: `Intl.DateTimeFormat` в `week-sky/src/clock.ts:16`. На экран время попадает строкой `ЧЧ:ММ` из этих частей (`week-sky/src/clock.ts:114`).

Типографика текста, которая в файлах соблюдена. В строках экрана нет `...`. Прямые двойные кавычки в пользовательском тексте не стоят. Кавычки в CSS — имя семейства `"Segoe UI"`. Многоточие `…` правилу не противоречит: его на экране нет. Загрузка на экране не пишется, отдельной строки «Loading» нет.

Движение, которое emil и `command.md` просят не портить. Библиотека анимации не импортируется. `transition: all` нет. `ease-in` нет. Входа из `scale(0)` нет. `@keyframes` нет. Смена недели мгновенная (`week-sky/src/main.ts:173`): emil для действия, которое повторяют, оставляет нулевую анимацию. `prefers-reduced-motion` в CSS нет. Анимируемого `transform` тоже нет, поэтому медиазапрос уменьшения движения нечего отключать. Единственная смена вида при нажатии — мгновенная `opacity` (M5).

Цветовая схема. `color-scheme` задан на `:root` и в тёмном медиазапросе (M3). Обе схемы описаны в одном файле.

Один главный акцент. Класс `primary` стоит только на «Следующая». «Предыдущая» — `quiet`. Это совпадает с quick-reference §4 `primary-action` в узком смысле: на экране одна залитая кнопка.

Пустой день. Цикл дней всегда пушит семь элементов. Если за день нет точных событий, в строки дня добавляется `QUIET_DAY` (`week-sky/src/forecast.ts:322`). Вводка начинается с `READER_KEY`.

Выделение текста прогноза. `user-select: none` не стоит на `body` (M2).

## Проверки на устройстве

Эмулятор рабочего стола телефоном не считается. Эта проверка смотрела файлы. Устройство не подключалось, эмулятор не запускался.

| Пункт | Что видно из кода | Что остаётся на устройство |
| --- | --- | --- |
| Hover залипает после касания | verified-from-code: селектора `:hover` нет | Авторскому стилю залипать нечему. Жест на телефоне не делался |
| Серая или синяя вспышка касания | verified-from-code: свойства нет (H3) | needs-a-device: есть ли вспышка в вебвью |
| `100vh` против `dvh` | verified-from-code: единиц высоты вьюпорта нет | Для этой ошибки устройства не требуется: нет оболочки на `vh` и нет прижатого низа |
| Зум страницы в поле | verified-from-code: полей нет | Для зума поля устройства не требуется |
| `touch-action` | verified-from-code: свойства нет (M1) | needs-a-device: пауза между касанием и `click` |
| Overscroll и pull-to-refresh | verified-from-code: свойства нет (L4) | needs-a-device: резинка и pull-to-refresh |
| Safe area | verified-from-code: частичные отступы (H4) | needs-a-device: вырез, шапка Telegram, домашний индикатор, боковой вырез в ландшафте |
| `user-select` на кнопках | verified-from-code: на `button` и `summary` свойства нет (M2) | needs-a-device: меню долгого нажатия |
| `theme-color` | verified-from-code: меты нет (M3) | needs-a-device: цвет строки состояния и хрома браузера |
| Запрет масштаба | verified-from-code: в viewport запрета нет | needs-a-device: не запирает ли масштаб сам хост Telegram |

Открытые проверки устройства, коротко: вспышка касания, задержка `click`, pull-to-refresh, перекрытие safe area, долгое нажатие на кнопку и на `summary`, цвет строки состояния, масштаб внутри Telegram, ландшафтное раздувание шрифта (L10), видимость системного кольца фокуса у `summary`, контраст уже подставленных `--tg-theme-*`.

## Совпадение с перечисленными дефолтами

Экран не совпадает ни с одним из пяти перечисленных в frontend-design сгустков. Это наблюдение по текущему CSS и по строкам, которые он показывает.

1. Тёплый крем около `#F4F1EA`, контрастный serif и терракота около `#D97757`. В файле другой фон, системный гротеск и синий акцент:

```css
--bg: #efeff3;
--button: #007aff;
```

```css
font: 16px/1.45 system-ui, -apple-system, "Segoe UI", sans-serif;
```

`week-sky/src/style.css:2`, `:7`, `:31`. Семейства serif в трёх файлах экрана нет.

2. Почти чёрный фон и один кислотный зелёный или вермильон. Тёмная схема — чёрный фон и синий акцент:

```css
--bg: #000000;
--button: #0a84ff;
```

`week-sky/src/style.css:15`, `:20`. Кислотно-зелёного и вермильона в файле нет.

3. Газетная полоса: волосные линейки, нулевой радиус, плотные колонки. Радиус кнопок и групп — 12px (`week-sky/src/style.css:77`, `:108`). Колонка одна, `max-width: 32rem` (`:36`). Между днями есть граница (`:148`).

4. Набор одинаковых карточек: один радиус на всё, тень `rgba(0,0,0,.1)`, градиентные заливки. Радиус 12px общий у `button` и `.group`. `box-shadow` и `gradient` в `style.css` нет. Группы стоят одним столбцом, между днями линейка.

5. Хром шаблона: разреженная подпись ВЕРХНИМ РЕГИСТРОМ над каждым заголовком, средние точки, подпись вида «СЛОВО — обрывок», почти чёрный `#0B0B0B` / `#111`, моноширинный шрифт для мелких данных, стрелка в конце кнопки. `text-transform` в CSS нет. Моноширинного семейства нет. Кнопки заканчиваются словами «Предыдущая» и «Следующая». Чёрный в тёмной схеме — `#000000`. Кикеры — «Как читать» и «По дням» (`week-sky/src/main.ts:89`, `:96`), кегль и трекинг такие:

```css
.title {
  color: var(--tg-theme-section-header-text-color, var(--muted));
  font-size: 0.82rem;
  font-weight: 600;
  letter-spacing: 0.01em;
}
```

`week-sky/src/style.css:50`. У `.kicker` трекинга нет (`:99`).

В тексте чтения есть тире между именем знака и оговоркой, `week-sky/src/forecast.ts:119`:

```ts
return `Луна ${SIGN_IN[sign]}. ${cap(temperamentSense(sign))}. ${SIGNS[sign].name} — ${SIGN_READING[sign]}.`;
```

Это один из перечисленных в пятом пункте приёмов. Остальных приёмов этого пункта на экране нет, поэтому пункт целиком экран не повторяет.

## Полнота

Не проверялось на устройстве и в эмуляторе всё из таблицы выше. Горизонтальная прокрутка на узкой ширине не измерялась: `overflow-x` в CSS не задан, текущие строки прогноза содержат пробелы.

Не измерялся контраст уже подставленных переменных Telegram (`--tg-theme-text-color`, `--tg-theme-hint-color`, `--tg-theme-button-color`, `--tg-theme-secondary-bg-color`, `--tg-theme-section-bg-color` и разделитель). Файл `telegram-web-app.js` не скачивался, момент записи им CSS-переменных не смотрелся.

Не измерялась длительность `computeWeek`. Правило скелета загрузки из-за этого не выносилось: неизвестно, есть ли ожидание дольше мгновения. Тесты не запускались.

Не проверялся Dynamic Type и системный крупный кегль. Тело задано в `16px`, часть размеров — в `rem` от корня. Масштаб страницы мета не запирает (это проходит). Обрезки текста в CSS нет.

`render()` не трогает `scrollTop`. После смены недели прокрутка остаётся там, где была. Отдельного правила «вернуть прокрутку к началу» в прочитанных списках нет, поэтому отдельной находки нет.

Разделители посчитаны и находкой не стали. Светлая линия `rgba(60, 60, 67, 0.18)` на белом даёт около `rgb(220, 220, 221)` и 1.37:1. Тёмная `rgba(84, 84, 88, 0.65)` на `#1c1c1e` даёт около `rgb(64, 64, 68)` и 1.65:1. Ряды поиска этого не покрывают. Для декоративной линии между абзацами порог 1.4.11 не применялся.

Не запускались `--design-system`, `--domain web`, `--domain style`, `--domain color`, `--domain typography`. Ряд Safe Area Insets из `app-interface.csv` в эти две команды не попал и не использовался. Палитра и шрифт не выбирались.

Не сводились правила, которым на этом экране нечего сопоставить: формы и поля, картинки, видео, карусель, жест перетаскивания, поповер, тултип, пружины, `clip-path`, чужая библиотека анимации. emil для этих узлов не применялся.

`Accept-Language` / `navigator.languages` не сводились: на странице одна русская лексика и `lang="ru"`, второй локали в коде нет.

Строки `lexicon.ts`, которые `main.ts` и `forecast.ts` на экран не кладут, в находки не шли. В том числе `WEEK_NOTE` и `WEEK_EXCLUSIVE`.

`dist/` не сверялся. `PRODUCT.md` правилами аудита не был.

Правило Title Case из `command.md` к русским заголовкам не применялось: оно описано как chicago style для английских заголовков и кнопок.
