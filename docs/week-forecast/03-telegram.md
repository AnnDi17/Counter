# Telegram Mini Apps: что нужно статической странице

Дата доступа: 2026-12-10. Ниже только то, что написано на открытых страницах core.telegram.org. Кода приложения здесь нет.

## Что строить

Статическая страница по HTTPS, которую клиент Telegram открывает как Mini App. На странице Mini Apps это сформулировано так: разработчики на JavaScript делают интерфейсы, которые запускаются прямо внутри Telegram и могут полностью заменить сайт.

Страница подключается к клиенту скриптом из раздела Initializing Mini Apps. После подключения доступен объект `window.Telegram.WebApp`. Показ страницы в клиенте описан методом `ready()`: он сообщает, что Mini App готов к отображению, прячет заглушку загрузки и показывает Mini App. Если `ready()` не вызван, заглушка скрывается, когда страница полностью загружена.

Отдельного чеклиста «без этих вызовов страница не считается запущенной» на странице нет. Имена из запроса, которые в тексте есть, разобраны в разделе «Вызовы»: обязательность показа привязана только к `ready()` и к полной загрузке страницы.

Вёрстка, которая на этих страницах относится к статической странице:

- Design Guidelines на странице Mini Apps: все элементы отзывчивые и спроектированы mobile-first; интерактивные элементы повторяют стиль, поведение и назначение уже существующих компонентов интерфейса; анимации плавные, желательно 60fps; у всех полей ввода и изображений есть подписи для доступности; приложение следит за динамическими цветами темы из API и использует их; интерфейс соблюдает safe area и content safe area, чтобы не пересекаться с элементами управления, особенно в fullscreen; на Android учитывается добавка к User-Agent и класс производительности устройства (`LOW`, `AVERAGE`, `HIGH`), на слабых устройствах анимации и визуальные эффекты уменьшают.
- Видимая высота. Поле `viewportHeight` — текущая высота видимой области. Приложение может показывать только верхнюю часть, нижняя остаётся за экраном. Пользователь может вытянуть Mini App на максимальную высоту, то же делает `expand()`. Частоты обновления `viewportHeight` недостаточно, чтобы плавно следовать за нижней границей окна. Этим значением не закрепляют элементы интерфейса у низа видимой области. Для этого в тексте указано поле `viewportStableHeight`: оно не меняется во время жеста и анимации и обновляется, когда Mini App достиг окончательного размера. Событие `viewportChanged` передаёт `isStateStable`; при `isStateStable=true` устойчивое состояние высоты изменилось. Текущая высота видимой части в обработчике — `this.viewportHeight`.
- Safe area. `safeAreaInset` — отступы системного интерфейса (вырезы, панели навигации). `contentSafeAreaInset` — область контента без перекрытия элементами интерфейса Telegram. У обоих объектов поля `top`, `bottom`, `left`, `right` в пикселях. События `safeAreaChanged` и `contentSafeAreaChanged` (Bot API 8.0+): обработчик без параметров, значения в `this.safeAreaInset` и `this.contentSafeAreaInset`.
- Высота окна при открытии. Main Mini App по умолчанию открывается на полную высоту, и пользователь не может уменьшить его до половины. Иначе — через @BotFather или параметр `mode=compact` в ссылке, тогда по умолчанию половина экрана. Direct Link Mini Apps с Bot API 7.6 по умолчанию тоже на полную высоту, без уменьшения до половины; `mode=compact` в ссылке открывает половину.
- Fullscreen. `requestFullscreen()` (Bot API 8.0+) запрашивает полноэкранный режим. В fullscreen шапка прозрачная; в тексте рекомендуется задать цвет шапки через `setHeaderColor`, чтобы по нему выбрать контрастный цвет строки состояния и других элементов управления.

Внешние ссылки, как они описаны для Mini App:

- `openLink(url[, options])` открывает ссылку во внешнем браузере. Mini App при этом не закрывается. С Bot API 6.4 поле `try_instant_view=true` открывает ссылку в Instant View, если это возможно. Метод можно вызывать только в ответ на действие пользователя с интерфейсом Mini App, например клик внутри Mini App или по главной кнопке.
- `openTelegramLink(url)` открывает ссылку Telegram внутри приложения Telegram. В текущей формулировке Mini App после вызова не закрывается. Отдельно написано: до Bot API 7.0 Mini App после этого вызова закрывался.
- Bot API 10.2, запись от 14 июля 2026 на страницах Bot API и changelog: использование методов Mini App с origin, отличного от исходного домена Mini App, запрещено. Защита будет автоматически включена для всех Mini Apps 20 июля 2026. От неё можно отказаться в Mini App @BotFather. При отказе ответственность бота — чтобы у Mini App не было ссылок на недоверенные сайты. На странице Mini Apps этой формулировки нет. Отдельного запрета обычного тега ссылки в HTML на открытых страницах нет: описаны методы `openLink` и `openTelegramLink` и правило про origin и недоверенные сайты.

Прямая ссылка и inline mode не дают Mini App доступ к чату: читать сообщения и отправлять новые от имени пользователя нельзя. Чтобы отправить сообщение, пользователя перенаправляют в inline mode, и он сам выбирает результат. Кнопка меню работает так же, как inline-кнопка.

## Скрипт

Точная вставка из раздела Initializing Mini Apps. Скрипт ставится в тег `<head>` до любых других скриптов:

```html
<script src="https://telegram.org/js/telegram-web-app.js?65"></script>
```

URL, как он записан в `src`:

https://telegram.org/js/telegram-web-app.js?65

Страница не объясняет, что означает `?65`. После подключения скрипта доступен `window.Telegram.WebApp`.

## Вызовы

Имена ниже есть в тексте. Это не список вызовов, без которых документация объявляет страницу незапущенной. Такого списка на странице нет.

`ready()` — метод. Сообщает приложению Telegram, что Mini App готов к отображению. Рекомендуется вызывать как можно раньше, как только загружены все существенные элементы интерфейса. После вызова заглушка загрузки скрывается и Mini App показывается. Если метод не вызван, заглушка скрывается только когда страница полностью загружена.

`expand()` — метод. Раскрывает Mini App на максимальную доступную высоту. Раскрыт ли он уже, показывает `Telegram.WebApp.isExpanded`: `True`, если высота максимальная; `False`, если Mini App занимает часть экрана и может быть раскрыт через `expand()`.

`themeParams` — поле, не метод. Тип `ThemeParams`. Объект текущих настроек темы в приложении Telegram. При событии `themeChanged` новые настройки читаются как `this.themeParams`.

`colorScheme` — поле, не метод. Строка, текущая схема цвета в приложении Telegram: «light» или «dark». Та же величина доступна как CSS-переменная `var(--tg-color-scheme)`. При `themeChanged` схема читается как `this.colorScheme`.

Высота viewport в тексте названа так:

- `viewportHeight` — текущая высота видимой области. CSS: `var(--tg-viewport-height)`.
- `viewportStableHeight` — высота видимой области в последнем устойчивом состоянии. CSS: `var(--tg-viewport-stable-height)`.

Safe area в тексте названа так:

- `safeAreaInset`, тип `SafeAreaInset`. CSS: `var(--tg-safe-area-inset-top)`, `var(--tg-safe-area-inset-bottom)`, `var(--tg-safe-area-inset-left)`, `var(--tg-safe-area-inset-right)`.
- `contentSafeAreaInset`, тип `ContentSafeAreaInset`. CSS: `var(--tg-content-safe-area-inset-top)`, `var(--tg-content-safe-area-inset-bottom)`, `var(--tg-content-safe-area-inset-left)`, `var(--tg-content-safe-area-inset-right)`.

Рядом в том же объекте, для полноты границ экрана, а не как условие запуска: `isExpanded`, событие `viewportChanged` с полем `isStateStable`, события `safeAreaChanged` и `contentSafeAreaChanged`.

## Как открыть из Telegram

На странице Mini Apps перечислено семь способов: основная Mini App с кнопки профиля, с keyboard button, с inline button, с кнопки меню бота, через inline mode, по прямой ссылке и из меню вложений. Ниже — те, без которых на этих страницах собирается запуск, дословно по смыслу формулировок документации.

Кнопка меню, страница Mini Apps, раздел Launching Mini Apps from the Menu Button:

> To configure the menu button, you must specify the text it should show and the Mini App URL. There are two ways to set these parameters:
>
> - To customize the button for all users, use @BotFather (the `/setmenubutton` command or Bot Settings > Menu Button).
> - To customize the button for both all users and specific users, use the setChatMenuButton method in the Bot API. For example, change the button text according to the user's language, or show links to different Mini Apps based on a user's settings in your bot.

Там же: по умолчанию в чате с ботом кнопка меню открывает список команд. С Bot API 6.0 она может запускать Mini App. Mini App, открытая кнопкой меню, работает точно так же, как при inline-кнопке. Страница Bot Features повторяет: кнопка меню может использоваться, чтобы запустить Mini App. В Bot API объект `MenuButton` описывает кнопку меню бота в личном чате и бывает одним из `MenuButtonCommands`, `MenuButtonWebApp`, `MenuButtonDefault`. Если для личного чата задана кнопка, отличная от `MenuButtonDefault`, применяется она; иначе — кнопка по умолчанию, которая открывает список команд.

`MenuButtonWebApp` — кнопка меню, которая запускает Web App. Поля:

- `type` — строка, тип кнопки, должен быть `web_app`.
- `text` — текст на кнопке.
- `web_app` — `WebAppInfo`. Описание Web App, который откроется при нажатии. Web App сможет отправить произвольное сообщение от имени пользователя методом `answerWebAppQuery`. Вместо URL Web App в объекте можно указать ссылку `t.me` на Web App этого бота; тогда Web App откроется так, как если бы пользователь нажал ссылку.

`WebAppInfo`, страница Bot API:

> url — String — An HTTPS URL of a Web App to be opened with additional data as specified in Initializing Web Apps.

Ссылка в этой фразе ведёт на `https://core.telegram.org/bots/webapps#initializing-mini-apps`. Видимый текст якоря — «Initializing Web Apps».

`setChatMenuButton` меняет кнопку меню бота в личном чате или кнопку по умолчанию. Возвращает `True` при успехе. `chat_id` необязателен: если не указан, меняется кнопка по умолчанию. `menu_button` — JSON-объект `MenuButton`, по умолчанию `MenuButtonDefault`.

Поле `web_app` есть и у кнопок клавиатуры:

- `KeyboardButton.web_app`, тип `WebAppInfo`. Если задано, при нажатии запускается описанный Web App. Web App сможет отправить служебное сообщение `web_app_data`. Доступно только в личных чатах.
- `InlineKeyboardButton.web_app`, тип `WebAppInfo`. Описание Web App, который запустится при нажатии. Web App сможет отправить произвольное сообщение от имени пользователя через `answerWebAppQuery`. Доступно только в личных чатах между пользователем и ботом. Не поддерживается для сообщений от имени business account и для эфемерных сообщений.

На странице Mini Apps про keyboard button: можно отправить `KeyboardButton` типа `web_app`, который открывает Mini App по указанному URL. Данные обратно боту передаёт `Telegram.WebApp.sendData` строкой в служебном сообщении. Про inline button: Mini App открывается с URL, указанным в кнопке, и кроме настроек темы получает основные сведения о пользователе (`ID`, `name`, `username`, `language_code`) и `query_id`.

Main Mini App, страница Mini Apps:

> If your bot is a mini app, you can unlock a number of features that streamline and simplify the way in which users view and interact with it. To do this, go to @BotFather and set up your bot's Main Mini App.

После настройки на профиле появляется кнопка Launch app, бот может открываться из профиля. Прямая ссылка на основную Mini App в текущем чате:

`https://t.me/botusername?startapp`

`https://t.me/botusername?startapp=command`

`https://t.me/botusername?startapp=command&mode=compact`

Непустой `startapp` попадает в поле `start_param` и в GET-параметр `tgWebAppStartParam`. Клиентская страница `https://core.telegram.org/api/bots/webapps` пишет: Main Mini Apps настраиваются через @botfather; URL основной Mini App задаётся там, в `messages.requestMainWebView` URL не передаётся.

Экран загрузки, запись Bot API 8.0 на странице Mini Apps: настройки в @BotFather по пути `/mybots > Select Bot > Bot Settings > Configure Mini App > Enable Mini App`. Страница Bot Features для заставки даёт путь `@Botfather > /mybots > Select bot > Bot Settings > Configure Mini App > Configure Splash Screen`.

Прямая ссылка, раздел Direct Link Mini Apps на странице Mini Apps. Mini App открывается прямо в текущем чате. Форматы:

`https://t.me/botusername/appname`

`https://t.me/botusername/appname?startapp=command`

`https://t.me/botusername/appname?startapp=command&mode=compact`

Непустой `startapp` передаётся в `start_param` и в GET-параметр `tgWebAppStartParam`. В этом режиме доступны `chat_type` и `chat_instance`. Клиентская страница пишет, что такие ссылки не требуют установки в меню вложений и что один бот может предлагать несколько Mini Apps, различаемых по `short_name`; `short_name` берётся из параметра `appname` ссылки.

HTTPS. Поле URL в `WebAppInfo` — HTTPS URL. Страница Bot Features, раздел Dedicated test environment:

> When working with the test environment, you may use HTTP links without TLS for testing your Web Apps or Web Login. Production links should use HTTPS.

Страница Mini Apps в разделе тестового окружения говорит короче: при работе с тестовым окружением для проверки Mini App можно использовать HTTP-ссылки без TLS. Фразы «Production links should use HTTPS» на странице Mini Apps нет, она на странице Bot Features.

## Без бота

Токен бота для самой страницы не нужен. В полях `window.Telegram.WebApp` токена нет. Страница — это HTTPS URL из `WebAppInfo.url` или URL, указанный при настройке кнопки меню и Main Mini App.

Где документация использует токен:

- Запросы Bot API идут по HTTPS в виде `https://api.telegram.org/bot<token>/METHOD_NAME`. Токен бот получает при создании. Это авторизация запросов бота, не поле страницы.
- Проверка данных Mini App делается на сервере бота. Дословно: «To validate data received via the Mini App, one should send the data from the Telegram.WebApp.initData field to the bot's backend». Секрет — HMAC-SHA-256 токена бота, константа `WebAppData` используется как ключ: `secret_key = HMAC_SHA256(<bot_token>, "WebAppData")`. С этим ключом подписывается data-check-string, результат сравнивается с параметром `hash`.
- Поле `initData`: строка с сырыми данными, удобная для проверки. Предупреждение в таблице: проверять данные из этого поля перед использованием на сервере бота.
- Поле `initDataUnsafe`: объект входных данных. Предупреждение: данным из этого поля доверять нельзя. Данные из `initData` следует использовать только на сервере бота и только после проверки.
- Третья сторона может проверить данные без токена бота: ей передают `Telegram.WebApp.initData` и `bot_id`, проверяется параметр `signature` (Ed25519, открытый ключ Telegram). Это тоже серверная проверка, не помещение токена в страницу.

`initData` странице, которая ничего не пишет на сервер и не узнаёт пользователя, документация читать и проверять не велит. Проверка описана для случая, когда данные используются: их отправляют на backend бота и сверяют там. Объект `WebAppInitData` пуст, если Mini App запущена с keyboard button или из inline mode. Кнопка меню ведёт себя как inline-кнопка, а та получает `ID`, `name`, `username`, `language_code` и `query_id`. Эти поля нужны, чтобы знать пользователя и чтобы бот мог вызвать `answerWebAppQuery`. Страница, которая пользователя не узнаёт и на сервер не пишет, эти поля по тексту не обязана читать. `query_id` в `WebAppInitData` — необязательное поле, уникальный идентификатор сессии, он нужен для отправки сообщений методом `answerWebAppQuery`.

Фраза про keyboard button «without communicating with any external servers» относится к `Telegram.WebApp.sendData`: бот получает служебное сообщение и может ответить без внешнего сервера. Это не описание открытия страницы без бота.

Что в открытых страницах не сказано про обычный браузер: нет описания поведения `telegram-web-app.js`, `ready()`, `expand()`, `themeParams`, `colorScheme`, высоты viewport и safe area, если тот же URL открыт не клиентом Telegram. Внутри Telegram тема, viewport и safe area приходят объектом `window.Telegram.WebApp` и одноимёнными CSS-переменными. Снаружи этого контракт страниц не задаёт.

Вход в Mini App на этих страницах всё равно идёт через бота: @BotFather, кнопка меню, кнопка клавиатуры, Main Mini App или прямая ссылка вида `t.me/botusername/...`. Отдельного способа открыть Mini App без бота текст не даёт.

## Тема

Страница Mini Apps, раздел Color Schemes: Mini Apps всегда в реальном времени получают данные о текущей цветовой теме пользователя, чтобы подстроить вид интерфейса, в том числе при переключении Day и Night и при своих темах. Design Guidelines: приложение следит за динамическими цветами темы, которые даёт API, и использует их.

Поля `ThemeParams`, имена дословно. Все помечены как Optional. Формат цвета `#RRGGBB`. Рядом указана CSS-переменная.

| Поле | CSS-переменная |
| --- | --- |
| `bg_color` | `var(--tg-theme-bg-color)` |
| `text_color` | `var(--tg-theme-text-color)` |
| `hint_color` | `var(--tg-theme-hint-color)` |
| `link_color` | `var(--tg-theme-link-color)` |
| `button_color` | `var(--tg-theme-button-color)` |
| `button_text_color` | `var(--tg-theme-button-text-color)` |
| `secondary_bg_color` | `var(--tg-theme-secondary-bg-color)` |
| `header_bg_color` | `var(--tg-theme-header-bg-color)` |
| `bottom_bar_bg_color` | `var(--tg-theme-bottom-bar-bg-color)` |
| `accent_text_color` | `var(--tg-theme-accent-text-color)` |
| `section_bg_color` | `var(--tg-theme-section-bg-color)` |
| `section_header_text_color` | `var(--tg-theme-section-header-text-color)` |
| `section_separator_color` | `var(--tg-theme-section-separator-color)` |
| `subtitle_text_color` | `var(--tg-theme-subtitle-text-color)` |
| `destructive_text_color` | `var(--tg-theme-destructive-text-color)` |

`section_bg_color`: в тексте рекомендуется использовать вместе с `secondary_bg_color`.

Схема: поле `colorScheme`, значения «light» и «dark», CSS `var(--tg-color-scheme)`.

Событие `themeChanged`: новые настройки и схема — `this.themeParams` и `this.colorScheme`.

Цвет рамки клиента, не полей страницы. `setHeaderColor(color)` и `setBackgroundColor(color)` задают цвет в `#RRGGBB` или ключевыми словами `bg_color` и `secondary_bg_color`. До Bot API 6.9 в `setHeaderColor` можно было передать только `Telegram.WebApp.themeParams.bg_color`, `Telegram.WebApp.themeParams.secondary_bg_color` или ключевые слова `bg_color`, `secondary_bg_color`. `setBottomBarColor(color)` (Bot API 7.10+) принимает `#RRGGBB` или ключевые слова `bg_color`, `secondary_bg_color` и `bottom_bar_bg_color`. Этот цвет применяется и к навигационной панели на Android.

## Источники

Дата доступа: 2026-12-10. Текст снят с этих URL:

- https://core.telegram.org/bots/webapps — скрипт, `window.Telegram.WebApp`, `ready`, `expand`, тема, viewport, safe area, кнопка меню, Main Mini App, прямая ссылка, проверка `initData`, design guidelines. Последняя запись Recent changes на этой странице: 11 июня 2026, Bot API 10.1.
- https://core.telegram.org/bots/api — `WebAppInfo.url` как HTTPS URL, `KeyboardButton.web_app`, `InlineKeyboardButton.web_app`, `MenuButton`, `MenuButtonWebApp` с полем `web_app` и `type` `web_app`, `setChatMenuButton`, форма запросов `https://api.telegram.org/bot<token>/METHOD_NAME`, запись Bot API 10.2 от 14 июля 2026 про origin и недоверенные сайты.
- https://core.telegram.org/bots/api-changelog — та же запись от 14 июля 2026, Bot API 10.2.
- https://core.telegram.org/bots/features — «Production links should use HTTPS», кнопка меню как способ открыть Mini App, путь настройки заставки в @BotFather, Main Mini App.
- https://core.telegram.org/api/bots/webapps — клиентское описание: URL Main Mini App задаётся в @botfather; прямые ссылки различают несколько Mini Apps по `short_name` из `appname`. Методы этой страницы — методы клиента MTProto, не методы страницы `telegram-web-app.js`.

## Пробелы

- На открытых страницах нет описания обычного браузера: что из `window.Telegram.WebApp` существует, если URL открыт не из Telegram.
- Нет фразы, что страница не считается запущенной без совместного набора `ready`, `expand`, `themeParams`, `colorScheme`, высоты viewport и safe area. С показом связан `ready()`, и при его отсутствии заглушка скрывается по полной загрузке страницы.
- Нет пошаговой команды @BotFather, которая создаёт именованное приложение для `https://t.me/botusername/appname`. Есть формат ссылки, поле `appname` и на клиентской странице соответствие `short_name`. Команда создания этого имени в открытом тексте не приведена. Для кнопки меню шаги есть: `/setmenubutton` или Bot Settings > Menu Button, плюс поле `web_app` у `MenuButtonWebApp`.
- Нет прямой фразы «не кладите токен бота в клиент». В полях Mini App токена нет; токен описан в URL Bot API и как ключ HMAC при проверке `initData` на сервере бота.
- Нет фразы «приложению без сервера и без узнавания пользователя `initData` не нужен». Есть другое: проверку делают на сервере бота перед использованием данных; `initDataUnsafe` не доверяют; при запуске с keyboard button и из inline mode `WebAppInitData` пуст.
- На дату доступа запись от 14 июля 2026 по-прежнему говорит, что защита origin «will be automatically enabled» 20 июля 2026. Отдельного предложения, что на 2026-12-10 она уже включена, на странице нет.
- Что делать, если необязательное поле `ThemeParams` отсутствует, страница не пишет.
- Значение `?65` в URL скрипта страница не объясняет.
