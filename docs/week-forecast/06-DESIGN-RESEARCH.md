# Экран чтения в Mini App: тема, viewport и колонка

Дата доступа ко всем внешним страницам: 2026-12-13. Ниже только то, что в этот день вернули вызовы Firecrawl, плюс локальные файлы `week-sky`, прочитанные в рабочем дереве в ту же дату. Память и выдержки без полного снимка страницы в рекомендации не входят.

Палитры здесь нет. Визуальные стили не ранжируются.

## Scope

Предмет: как текущему клиенту Telegram отдать тему и viewport, и как в разметке устроена колонка чтения. Экран — одна точная недельная сводка неба обычным русским языком: сезон Солнца, фаза Луны, партильные аспекты.

Это не повтор обзора эфемерид и не повтор официального скрипта. Те страницы уже лежат в `docs/week-forecast/04-ui-research.md` и `docs/week-forecast/03-telegram.md`, обе с датой доступа 2026-12-10. Здесь добавлено то, чего там нет: документация клиентского SDK на тему и viewport и реальная разметка колонки.

Читатель этого задания уже отклонил тёмный антиквенный альманах и голые гуморальные слова. Это ограничение задания, не новый осмотр экрана.

Приложение `week-sky` — Vite и TypeScript, без React. В `week-sky/package.json` зависимости только `astronomy-engine`, в devDependencies `typescript` и `vite`. В `week-sky/index.html` уже стоит официальный скрипт `https://telegram.org/js/telegram-web-app.js?65`. `week-sky/src/main.ts` вызывает у `window.Telegram.WebApp` только `ready()` и `expand()`. Переписывать страницу на React этот файл не предлагает.

Скилл `.agents/skills/frontend-design/SKILL.md` перечисляет частые сгенерированные Defaults, и прямо пишет, что это не запрет: для части брифов они уместны, но это заготовки, а не выбор. Если бриф сам просит такой вид, слова брифа важнее списка. Если ось свободна, тратить её на заготовку скилл не советует. Список, который следующий визуальный проход держит как ограничение, а не как выбранное направление:

- тёплый кремовый фон и контрастная антиква;
- почти чёрный фон и один кислотный акцент;
- газетная полоса: волосяные линейки, нулевой радиус, плотные колонки;
- одинаковые скруглённые карточки;
- надзаголовки капителью.

Этот файл направление из списка не выбирает.

## Firecrawl log

`conversationId` для `firecrawl_search` и `firecrawl_scrape`: `6991da9c-6b12-49cf-a91f-76aef2ea11e2`. В `firecrawl_developer_search` поля `conversationId` нет, идентификатор туда не передавался. У двух ответов `firecrawl_developer_search` в теле нет operation id.

| Инструмент | Запрос или URL | Что взято | id |
| --- | --- | --- | --- |
| `firecrawl_search` | `telegram-mini-apps tma.js themeParams.bindCssVars viewport.bindCssVars --tg-theme-bg-color SDK documentation` | Ссылки: issue 659 (только заголовок), npm `@tma.js/sdk`, `core.telegram.org/bots/webapps`, статья dev.to. Страницы по этим ссылкам этим вызовом не читались | `01a26fa0-e678-7379-b74d-bbf82e6391ea` |
| `firecrawl_search` | `site:github.com telegram-ui Section Cell AppRoot component source "@telegram-apps/telegram-ui"` | Репозиторий TelegramUI, issue 89, путь README. Шумные файлы в разбор не брались | `01a26fa0-ee70-70ca-820f-83b5bfcdf09a` |
| `firecrawl_developer_search` | `@telegram-apps/sdk themeParams.bindCssVars viewport.bindCssVars NotMountedError contentSafeAreaInsets CSS variables init example` | Указатели на docs theme-params, viewport и issues 639, 694, 85, 168, 285. В рекомендацию пошли только страницы, снятые следом целиком | в ответе нет id |
| `firecrawl_scrape` | `https://github.com/telegram-mini-apps/tma.js/blob/3248d42818a11e2ec2c6a8404208a8676b1a2ded/apps/docs/packages/tma-js-sdk/features/theme-params.md` | Весь текст файла, HTTP 200. Импорт `@tma.js/sdk`, `mount`, `isDark`, `bindCssVars`, `NotMountedError`, `CSSVarsBoundError` | `01a26fa1-d973-71fd-b5ca-0973e8d3e5d0` |
| `firecrawl_scrape` | тот же коммит, `.../features/viewport.md` | Весь текст файла, HTTP 200. `expand`, insets, `bindCssVars`, имена `--tg-viewport-*` | `01a26fa1-e2bd-72da-a804-36003e4dd395` |
| `firecrawl_scrape` | `https://github.com/telegram-mini-apps/telegram-apps/issues/639` | Issue целиком, HTTP 200. Итоговый URL: `https://github.com/Telegram-Mini-Apps/tma.js/issues/639`. Шапка страницы: Closed | `01a26fa1-ec98-7728-b187-2b5755420c74` |
| `firecrawl_scrape` | `https://github.com/telegram-mini-apps/telegram-apps/issues/169` | Issue целиком, HTTP 200. Итоговый URL: `https://github.com/Telegram-Mini-Apps/tma.js/issues/169`. Шапка: Closed. Комментарий с правкой `secondary_bg_color` | `01a26fa1-f719-71f8-96e2-6c0349a4f0bb` |
| `firecrawl_developer_search` | `telegram-ui Section component header Cell subtitle children React markup AppRoot styles.css` | README, issue 107 (фикс в 2.1.13), выдержка getting-started, issue 89. Выдержка Storybook страницей не считается: iframe снят отдельно и превью не дал | в ответе нет id |
| `firecrawl_search` | `site:github.com/telegram-mini-apps-dev/TelegramUI Section.tsx header footer Cell` | В вебе почти пусто. В дополнительной выдаче: README, issues 24, 96, 109, 14. Дальше целиком снят issue 24 | `01a26fa3-076c-76fc-be0e-4f92e1a8e21c` |
| `firecrawl_scrape` | `https://github.com/telegram-mini-apps-dev/telegramui/blob/00c87ea84f34f2869ce9d725c453349b0d1c91bc/src/Platform%20And%20Palette.mdx` | Весь MDX, HTTP 200. Basic и Custom variables, платформы iOS, Android, web. Блока кода с именами переменных нет | `01a26fa3-1778-7245-8494-64dcea6f64c7` |
| `firecrawl_scrape` | `https://tgui.xelene.me/iframe.html?viewMode=docs&id=getting-started--documentation` | HTTP 200. Заголовок «No Preview»: нет историй или ни одна не выбрана. Раскладки экрана в ответе нет | `01a26fa3-2059-737e-be53-8be919c682ad` |
| `firecrawl_scrape` | `https://www.npmjs.com/package/@telegram-apps/sdk` | Страница версии. Текст страницы: `3.11.8`, «Published a year ago». Бейдж ведёт на `https://docs.telegram-mini-apps.com/packages/telegram-apps-sdk/2-x`. Фрагмента `themeParams` в этом readme нет | `01a26fa3-2ba7-73af-b06b-d2388e376bef` |
| `firecrawl_scrape` | `https://www.npmjs.com/package/@telegram-apps/telegram-ui` | Версия `2.1.13`, «Published a year ago». Строка `npm i @telegram-apps/telegram-ui`. Пример: `AppRoot` и `Placeholder`. Спонсорство TON Foundation | `01a26fa3-366a-722a-9f5f-57cfea4cc465` |
| `firecrawl_scrape` | `https://github.com/telegram-mini-apps-dev/telegramui/issues/24` | Issue целиком, HTTP 200. Шапка: Closed. Разметка `List` / `Section` / `Cell` и `var(--tgui--secondary_bg_color)` | `01a26fa4-6ba7-748e-9896-1abd4ec3456f` |
| `firecrawl_scrape` | `https://api.github.com/repos/telegram-mini-apps-dev/telegramui/contents/src?ref=00c87ea84f34f2869ce9d725c453349b0d1c91bc` | Список `src`: `Getting Started.mdx` (sha `36470f854d3498ce71c0c957ee40818a3fbfc9de`), `Platform And Palette.mdx`, каталог `components` | `01a26fa4-759e-7269-8e24-8dd2796eb9b5` |
| `firecrawl_scrape` | `https://www.npmjs.com/package/@tma.js/sdk` | Версия `3.3.0`, «Published 5 months ago». Установка `npm i @tma.js/sdk`. Пример readme: `init()` и `backButton.mount()`. Ссылка на `https://docs.telegram-mini-apps.com/packages/tma-js-sdk` | `01a26fa4-7714-7767-94d1-3a9707318e41` |
| `firecrawl_scrape` | `https://core.telegram.org/bots/webapps` | Вызов не выполнен. Текст ответа: «Firecrawl can't scrape this site because it is currently not supported.» Идентификатора снимка нет | нет id |
| `firecrawl_developer_search` | `telegram-mini-apps-dev telegramui Section.tsx header footer Cell component source markup` | Снова README и issues 94, 24, 27. Issues 94 и 27 целиком не снимались и в слои не входят | в ответе нет id |
| `firecrawl_scrape` | `https://raw.githubusercontent.com/telegram-mini-apps-dev/TelegramUI/00c87ea84f34f2869ce9d725c453349b0d1c91bc/src/Getting%20Started.mdx` | Весь файл, 1816 байт. `AppRoot`, `List`, `Section`, `Cell` | `01a26fa5-5f12-76a9-a6b0-58febcccaf20` |
| `firecrawl_scrape` | `https://api.github.com/repos/telegram-mini-apps-dev/telegramui/contents/src/components?ref=00c87ea84f34f2869ce9d725c453349b0d1c91bc` | Каталоги `Blocks`, `Feedback`, `Form`, `Layout`, `Misc`, `Navigation` | `01a26fa5-638d-747f-9cf1-5ffd095d056e` |
| `firecrawl_scrape` | `https://raw.githubusercontent.com/telegram-mini-apps-dev/TelegramUI/00c87ea84f34f2869ce9d725c453349b0d1c91bc/src/components/Blocks/Section/Section.tsx` | Весь компонент: `section`, шапка, тело, `Divider` между детьми, подвал | `01a26fa5-dde7-7042-b70e-8d1c5b807615` |
| `firecrawl_scrape` | `https://raw.githubusercontent.com/telegram-mini-apps-dev/TelegramUI/00c87ea84f34f2869ce9d725c453349b0d1c91bc/src/components/Blocks/Cell/Cell.tsx` | Весь компонент: `before` / `middle` / `after`, пропуск пустых слотов | `01a26fa5-e21c-7795-8629-f8fe5042e844` |

После отказа Firecrawl на `core.telegram.org` инструменты Exa `web_search_exa` и `web_fetch_exa` не вызывались: пространство Exa в статусе `needsAuth`, а `mcp_auth` в этом проходе не вызывается. Страница официальной документации 2026-12-13 не перечитывалась.

## Что 03 и 04 уже установили

`docs/week-forecast/03-telegram.md`, дата доступа 2026-12-10. Официальный скрипт, объект `window.Telegram.WebApp`, `ready()`, `expand()`, поле `themeParams`, `colorScheme`, события `themeChanged` и `viewportChanged`. Имена CSS темы, как они были на странице в тот день: `--tg-theme-bg-color`, `--tg-theme-text-color`, `--tg-theme-hint-color`, `--tg-theme-link-color`, `--tg-theme-button-color`, `--tg-theme-button-text-color`, `--tg-theme-secondary-bg-color`, `--tg-theme-header-bg-color`, `--tg-theme-bottom-bar-bg-color`, `--tg-theme-accent-text-color`, и дальше `section_bg_color`, `section_header_text_color`, `section_separator_color`, `subtitle_text_color`, `destructive_text_color`. Высота: `--tg-viewport-height`, `--tg-viewport-stable-height`. Отступы официального скрипта: `--tg-safe-area-inset-*` и `--tg-content-safe-area-inset-*`. Design guidelines той страницы: mobile-first, контролы как у Telegram, 60fps, подписи у полей и картинок, цвета темы, safe area и content safe area, на Android класса `LOW` меньше движения. Показ связан с `ready()`. Отдельного описания обычного браузера на тех страницах не было.

`docs/week-forecast/04-ui-research.md`, дата доступа 2026-12-10. Экраны положений и фаз: astro.com Current Planets, вход в эфемериду, timeanddate фазы Луны и список событий, файл `hlh1000/Ephemeris2026`. Неделя там была шагом момента (`604800000`) или лунацией, не колонкой текста. Журнальный гороскоп без расчёта и блок Tarot в рекомендацию не входили. Пустая календарная неделя и строка ошибки расчёта на тех экранах не встретились.

Локально, 2026-12-13, `week-sky/src/style.css` уже читает официальные имена из того списка 03, не имена SDK с префиксом viewport. Пример:

```css
padding-top: calc(var(--tg-content-safe-area-inset-top, 0px) + 12px);
padding-bottom: calc(var(--tg-content-safe-area-inset-bottom, 0px) + 28px);
```

Рядом фон и текст: `var(--tg-theme-secondary-bg-color)` и `var(--tg-theme-text-color)`. Запасные значения этих переменных этот файл как палитру не разбирает.

## Patterns kept

В рекомендацию входят три приёма, у каждого есть визуал, логика и цитата кода.

### 1. Тема через `themeParams` в документации SDK

Страница: `https://github.com/telegram-mini-apps/tma.js/blob/3248d42818a11e2ec2c6a8404208a8676b1a2ded/apps/docs/packages/tma-js-sdk/features/theme-params.md`. Снято 2026-12-13, HTTP 200. На странице файл помечен как 133 строки, последний коммит файла на этом снимке `a8be56c`, 11 октября 2026, сообщение «docs: describe v4 packages».

Визуал. Метод `bindCssVars` создаёт переменные `--tg-theme-{key}`, ключ в kebab-case. В комментарии документации примеры такие: `--tg-theme-bg-color: #17212b`, `--tg-theme-button-color: #5288c1`, `--tg-theme-accent-text-color: #6ab2f2`. Это примеры в комментарии, не палитра этого экрана. Если клиент цвет не передал, вычисляемое значение цвета — `undefined`. Отдельного рисунка экрана на странице нет.

Логика. `themeParams.mount()` берёт тему из параметров запуска или восстанавливает состояние до перезагрузки и слушает `theme_changed`. При событии новая тема заменяет текущую целиком. `mount` бросает `NotInitializedError`, если SDK не инициализирован. Пока компонент смонтирован, `isMounted()` истинно. `isDark()` истинно, когда `bg_color` тёмный, и ложно, когда фон светлый или отсутствует. `bindCssVars` бросает `NotMountedError`, если компонент не смонтирован, и `CSSVarsBoundError`, если переменные уже привязаны. Функция-аргумент может вернуть пустое значение, тогда переменная не создаётся. Возврат `bindCssVars` снимает переменные.

Отдельно, issue `https://github.com/telegram-mini-apps/telegram-apps/issues/169`, снято целиком 2026-12-13. Шапка страницы показывает Closed. Ход на странице такой: открыто 6 ноября 2023; 8 ноября 2023 автор закрыл как completed после ответа, что различие платформ само по себе не баг пакета; 4 августа 2024 комментарий открыл снова и описал `secondary_bg_color` на iOS. Direct Link вместе с `@telegram-apps/sdk` дал `#000000`, три другие комбинации (menu button и официальный sdk) дали `#1c1c1d`. Про Android в том комментарии сказано, что сказать нечего. 25 августа 2024 тот же комментатор приводит фрагмент, который он относит к `telegram-web-apps.js`, строки L383–L387: при равенстве `bg_color` и `secondary_bg_color` значению `#1c1c1d` скрипт записывает в `secondary_bg_color` значение `#2c2c2e`. Меняется вторичный фон, не `bg_color`. Там же обходной вызов `postEvent("web_app_request_theme")`. 30 сентября 2024 сопровождающий пишет, что проблема не на стороне SDK, и указывает на этот обход. Дальше страница показывает закрытие as not planned, повторное открытие и закрытие as completed, всё 30 сентября 2024. Картинки issue — приватные URL, пиксели не читались. Живой iOS на 2026-12-13 не открывался, страница этого не утверждает.

Код. Импорт и монтирование:

```ts
import { themeParams } from '@tma.js/sdk';

themeParams.mount();
themeParams.isMounted(); // true
```

Тёмная тема:

```ts
themeParams.isDark(); // boolean
```

Текст страницы рядом: истинно, если `bg_color` тёмный, ложно, если светлый или отсутствует.

Привязка переменных:

```ts
themeParams.bindCssVars();
// Creates CSS variables like:
// --tg-theme-bg-color: #17212b
// --tg-theme-button-color: #5288c1
// --tg-theme-accent-text-color: #6ab2f2

themeParams.isCssVarsBound(); // true
```

Исключения, как они перечислены на странице: `NotMountedError`, если компонент не смонтирован; `CSSVarsBoundError`, если переменные уже привязаны.

Правка вторичного фона из комментария issue 169:

```js
// temp iOS fix
if (theme_params.bg_color == '#1c1c1d' &&
    theme_params.bg_color == theme_params.secondary_bg_color) {
    theme_params.secondary_bg_color = '#2c2c2e';
}
```

Имя пакета в этом фрагменте документации — `@tma.js/sdk`. Страница npm этого имени 2026-12-13 показывает `3.3.0` и в своём readme приводит `init()` и `backButton.mount()`, не `themeParams`. Страница npm `@telegram-apps/sdk` в тот же день показывает `3.11.8` и бейдж на документацию пути `telegram-apps-sdk/2-x`. Архивы обеих версий не открывались. Цитата выше — из файла документации на коммите `3248d42818a11e2ec2c6a8404208a8676b1a2ded`, не из архива npm.

Для этой страницы вызов SDK не подменяет уже стоящий официальный скрипт. `main.ts` по-прежнему вызывает `ready()` и `expand()` у `window.Telegram.WebApp`. Имена `--tg-theme-*` в документации SDK совпадают по шаблону с именами, которые 03 уже выписал с официальной страницы. Повторной сверки официальной страницы 2026-12-13 не было.

### 2. Viewport SDK: высота, раскрытие, safe area

Страница: `https://github.com/telegram-mini-apps/tma.js/blob/3248d42818a11e2ec2c6a8404208a8676b1a2ded/apps/docs/packages/tma-js-sdk/features/viewport.md`. Снято 2026-12-13, HTTP 200. На снимке 217 строк, последний коммит файла `06d63ee`, 30 ноября 2026, «feat: finalize the API before the v4 stable release».

Визуал. `bindCssVars` пишет пиксели. Имена по умолчанию `--tg-viewport-{key}`. В комментарии: `--tg-viewport-height`, `--tg-viewport-width`, `--tg-viewport-stable-height`, `--tg-viewport-safe-area-inset-top`, `--tg-viewport-safe-area-inset-bottom`, `--tg-viewport-safe-area-inset-left`, `--tg-viewport-safe-area-inset-right`, `--tg-viewport-content-safe-area-inset-top` и три остальных content-inset. Пример чисел в комментарии: высота `675px`, верх content safe area `46px`, низ safe area `34px`. Это пример документации.

Имена отступов в этом SDK другие, чем имена официального скрипта в 03 и чем имена в `style.css`. Официальный скрипт в 03: `--tg-safe-area-inset-top`, `--tg-content-safe-area-inset-top`. SDK на этой странице: `--tg-viewport-safe-area-inset-top`, `--tg-viewport-content-safe-area-inset-top`. Высота совпадает по имени с 03: `--tg-viewport-height`, `--tg-viewport-stable-height`. Страница уже читает `--tg-content-safe-area-inset-top` и `--tg-content-safe-area-inset-bottom`. Подмена этих имён на имена с `-viewport-` из SDK в этом файле не предлагается.

Логика. `viewport.expand()` раскрывает Mini App на максимальную высоту, монтирования не требует и бросает `NotInitializedError`, если SDK не инициализирован. `mount()` асинхронный: пока идёт, `isMounting()` истинно, после успеха `isMounted()` истинно. На desktop и web (`macos`, `tdesktop`, `unigram`, `web`, `weba`, `webk`) размер берётся из окна, без запроса. Safe area и content safe area запрашиваются, если клиент их поддерживает (Mini Apps v8.0 и новее). Иначе insets — нули. Это правило документации, отдельное от issue 639. `mount` отклоняет промис с `NotInitializedError`, `TimeoutError` или `signal.reason`. `safeMount` возвращает `TimeoutError` результатом, не броском. `height` меняется во время жеста, `stableHeight` — высота последнего устойчивого состояния. `bindCssVars` бросает `NotMountedError`, если компонент не смонтирован, и `CSSVarsBoundError`, если переменные уже привязаны.

Issue `https://github.com/telegram-mini-apps/telegram-apps/issues/639`, снято целиком 2026-12-13. Шапка страницы показывает Closed. Закрыто as completed в `#642` 30 января 2025. Клиент в отчёте: Telegram Desktop. Автор пишет, что `viewport.bindCssVars()` на перезагрузке и инициализации ставит переменные `0px`, и на вопрос «какие» отвечает «All». В его примере импорт из `@telegram-apps/sdk-vue`, `viewport.mount()` без `await`, затем `setTimeout(() => viewport.bindCssVars(), 100)`. Сопровождающий после закрытия: «Must be fine with the latest updates!» Картинка — приватный URL, пиксели не читались. Документ viewport от 30 ноября 2026 про нули на инициализации не пишет: он требует завершённого `mount` перед `bindCssVars` и описывает нули только для клиента без insets (до Mini Apps v8.0).

Код. Раскрытие и insets:

```ts
import { viewport } from '@tma.js/sdk';

viewport.expand();
```

```ts
viewport.safeAreaInsets(); // { top: 0, bottom: 34, left: 0, right: 0 }
viewport.contentSafeAreaInsets(); // { top: 46, bottom: 0, left: 0, right: 0 }
```

Привязка:

```ts
viewport.bindCssVars();
// Creates CSS variables like:
// --tg-viewport-height: 675px
// --tg-viewport-stable-height: 675px
// --tg-viewport-safe-area-inset-top: 0px
// --tg-viewport-content-safe-area-inset-top: 46px
```

Фрагмент отчёта 639, таймаут автора:

```js
import { init, viewport } from '@telegram-apps/sdk-vue';

init();

viewport.mount();
setTimeout(() => viewport.bindCssVars(), 100);
```

Текущий `bootTelegram` в `main.ts` вызывает `expand()` у официального объекта. Это вызов, который 03 уже описал. Метод `viewport.expand()` из цитаты выше принадлежит другому импорту, `@tma.js/sdk`.

### 3. Колонка: `Section` и `Cell`

Живой Storybook `https://tgui.xelene.me/iframe.html?viewMode=docs&id=getting-started--documentation` 2026-12-13 вернул HTTP 200 и текст «No Preview»: историй нет или ни одна не выбрана. Нарисованного экрана там нет, раскладка из этого ответа не выводится.

Колонка взята из исходников коммита `00c87ea84f34f2869ce9d725c453349b0d1c91bc`, снятых 2026-12-13:

- `src/Getting Started.mdx`, sha `36470f854d3498ce71c0c957ee40818a3fbfc9de`;
- `src/components/Blocks/Section/Section.tsx`;
- `src/components/Blocks/Cell/Cell.tsx`;
- issue `https://github.com/telegram-mini-apps-dev/telegramui/issues/24`.

Визуал, по разметке, не по скриншоту. Пример в Getting Started рисует одну группу: заголовок «Header for the section», три строки «Chat Settings», «Data and Storage», «Devices», подвал «Footer for the section». Компонент `Section` выводит элемент `section`, внутри шапку, тело и подвал. Между соседними детьми стоит `Divider`, после последнего ребёнка делителя нет. `Cell` ставит корень `div` (через `Tappable`, `Component` по умолчанию `'div'`): слева `before`, в середине сверху вниз subhead, заголовок, hint, subtitle, description, справа `after`. Как выглядят отступы, радиус и шрифт, файлы CSS-модулей не говорят: `Section.module.css` и `Cell.module.css` не скачивались. Компонент `Divider` тоже не открывался, поэтому толщина линии неизвестна.

Логика. Строковый `header` оборачивается в `SectionHeader`, строковый `footer` в `SectionFooter`. Нестроковый узел вставляется как есть. Отдельной фразы на пустой список в `Section.tsx` нет: `Children.map` без детей не создаёт ни строк, ни делителей. Один ребёнок делителя не получает, условие `index < Children.count(children) - 1`. В `Cell` слот не попадает в дерево, если `hasReactNode` для него ложно. Заголовок строки пропускается, когда нет `children`, `hint` и `titleBadge`. Пропа `error` в снятом списке пропов `Cell` нет.

Пример Getting Started всегда передаёт массив из трёх строк. Ветки пустого массива и ошибки в этом файле нет.

Issue 24, шапка Closed, закрыт as completed 5 мая 2024. Автор пишет о неверном тёмном фоне на Telegram Desktop и задаёт и `List`, и `Section` фоном `var(--tgui--secondary_bg_color)`. Картинка приватная, пиксели не читались. Комментарий ссылается на `Telegram-Mini-Apps/tma.js#285` как temporary solution. Страница 285 не снималась, её код сюда не входит.

`Platform And Palette.mdx` на том же коммите (последний коммит файла на снимке `249edbf`, 8 апреля 2024) описывает `AppRoot` словами: basic variables наследуют тему Telegram или, если темы нет, значения библиотеки; custom variables — добавка сверх темы; платформа в тексте — iOS, Android или web. Имен CSS-переменных и блока кода в этом MDX нет. В `Section.tsx` дополнительные классы ставятся только при `platform === 'base'` и `platform === 'ios'`. Файл `usePlatform` не открывался, поэтому строка `'base'` здесь не приравнена ни к Android, ни к web.

Набор React. Установка на странице npm `@telegram-apps/telegram-ui` `2.1.13`: `npm i @telegram-apps/telegram-ui`. В Getting Started того коммита строка другая: `npm install @telegram-apps/telegram-ui`. Оба снимка 2026-12-13. Использование в обоих местах требует `import '@telegram-apps/telegram-ui/dist/styles.css'` и оболочки `AppRoot`. Текущее приложение React не содержит. Ставить этот пакет и переписывать страницу на React этот проход не предлагает. В рекомендацию входит устройство колонки: `section`, шапка, строки, делитель только между строками, подвал; у строки заголовок и необязательные вторичные строки, пустые слоты в дерево не входят. Сезон, фаза и партильные аспекты могут быть такими строками текста. Таблицу положений этот приём не заменяет: таблицы уже разобраны в 04.

Код. Пример колонки из Getting Started:

```jsx
import { AppRoot, Cell, List, Section } from '@telegram-apps/telegram-ui';

const cellsTexts = ['Chat Settings', 'Data and Storage', 'Devices'];

export const App = () => (
  <AppRoot>
    <List>
      <Section header="Header for the section" footer="Footer for the section">
        {cellsTexts.map((cellText, index) => (
          <Cell key={index}>
            {cellText}
          </Cell>
        ))}
      </Section>
    </List>
  </AppRoot>
);
```

Разметка `Section`:

```tsx
return (
  <section
    className={classNames(
      styles.wrapper,
      platform === 'base' && styles['wrapper--base'],
      platform === 'ios' && styles['wrapper--ios'],
      className,
    )}
    {...restProps}
  >
    <div className={styles.bodyWithHeader}>
      {headerWithWrapper}
      <div className={styles.body}>
        {Children.map(children, (child, index) => (
          <>
            {child}
            {index < Children.count(children) - 1 && (
              <Divider className={styles.divider} />
            )}
          </>
        ))}
      </div>
    </div>
    {footerWithWrapper}
  </section>
);
```

Середина `Cell`:

```tsx
<div className={styles.middle}>
  {hasReactNode(subhead) && (
    <Subheadline className={styles.subhead} level="2" weight="3">
      {subhead}
    </Subheadline>
  )}
  {hasTitle && (
    <Title className={styles.head}>
      {hasReactNode(children) && <span className={styles.title}>{children}</span>}
      {hasReactNode(hint) && <span className={styles.hint}>{hint}</span>}
      {hasReactNode(titleBadge) && titleBadge}
    </Title>
  )}
  {hasReactNode(subtitle) && (
    <Subheadline className={styles.subtitle} level="2" weight="3">
      {subtitle}
    </Subheadline>
  )}
  {hasReactNode(description) && (
    <Description className={styles.description}>
      {description}
    </Description>
  )}
</div>
```

Переменная фона из issue 24:

```jsx
background: 'var(--tgui--secondary_bg_color)'
```

## Чего не копировать

Тёмный антиквенный альманах и голые гуморальные слова. Читатель этого задания их уже отклонил. Голые числа без фразы сюда же: 04 уже оставил за бортом журнальный гороскоп без расчёта и блок Tarot в `Ephemeris2026`. Таблицы положений, лунации и сетка месяца из 04 в этот экран чтения не переносятся.

TON и платежи. В readme npm `@telegram-apps/telegram-ui` `2.1.13` есть фраза о спонсорстве TON Foundation и ссылка `https://github.com/ton-society/grants-and-bounties/issues/364`. Этот issue не открывался. Платёжного экрана и навыка оплаты в снятых страницах нет. В колонку чтения они не входят.

React-набор `@telegram-apps/telegram-ui` как замена страницы. Цитаты `Section` и `Cell` выше описывают дерево. Пакет в `week-sky` не ставится.

Шестнадцатеричные примеры из комментариев SDK (`#17212b`, `#5288c1`, `#6ab2f2`, `#1c1c1d`, `#2c2c2e`) как палитра экрана. Это значения в документации и в комментарии issue.

Список Defaults из `.agents/skills/frontend-design/SKILL.md` как выбранный стиль. Он записан в Scope как ограничение следующего прохода. Ранжира этих видов здесь нет.

## Пробелы

- `https://core.telegram.org/bots/webapps` 2026-12-13 не прочитан. Firecrawl ответил, что сайт сейчас не поддерживается, id снимка нет. Exa не вызывался: коннектор требует авторизации, `mcp_auth` не вызывался. Имена темы, design guidelines и формулировка про Android `LOW` остаются в силе только как текст 03 от 2026-12-10. Совпадение с живой страницей на 2026-12-13 не проверено.
- Storybook iframe отдал «No Preview». Картинки issues 169, 639 и 24 не читались: приватные URL. Нарисованной колонки и нарисованного сбоя темы нет.
- `Section.module.css`, `Cell.module.css`, `Divider` и `usePlatform` не открывались. Цвет, кегль, радиус и соответствие `'base'` платформе Android или web неизвестны.
- Архив `@tma.js/sdk@3.3.0` не открывался. Readme этой версии показывает `init` и `backButton`, не `themeParams`. Совпадение `3.3.0` с файлом theme-params.md на коммите `3248d42` не доказано. Архив `@telegram-apps/sdk@3.11.8` тоже не открывался; его бейдж указывает на документацию `2-x`, эта страница не снималась. Issue 639 написан на `@telegram-apps/sdk-vue`, не на импорт из theme-params.md.
- Issue 285, на который ссылается issue 24, не снимался. Issues 94, 27, 89, 96, 107, 109 и 659 в поиске только упомянуты, целиком не читались.
- `Platform And Palette.mdx` не называет ни одной CSS-переменной. Откуда библиотека берёт конкретное имя basic variable, из этого файла не видно.
- Пустая неделя и ошибка расчёта на страницах этого прохода не показаны. В `Section` нет фразы пустого состояния, в `Cell` нет пропа ошибки. Это не экран пустой недели. Тот пробел 04 уже записал для эфемерид и здесь не закрыт.
- Клиент Telegram в этот день не запускался. Поведение `bindCssVars` и расхождение `secondary_bg_color` проверены текстом страниц, не живым iOS или Desktop.
