# Экран недельной эфемериды: наблюдение чужих экранов

Дата доступа в журнале: 2026-12-10.

Скилл `/home/ubuntu/.cursor/skills/design-research/SKILL.md` не найден: каталога `/home/ubuntu/.cursor/skills` нет. Файла `~/.cursor/skills-cursor/design-research/SKILL.md` тоже нет. Дальше выполнен бриф этого задания.

Предмет наблюдения: как уже устроены экран эфемериды, экран фаз Луны и список астрономических событий. Внешний вид не придумывался и не ранжировался. Приём без слоя кода в рекомендацию не входит.

`conversationId` Firecrawl после первого ответа: `895bb319-eb91-43da-b094-dd7605062a74`. Его передавали во все следующие вызовы `firecrawl_search` и `firecrawl_scrape`. У `firecrawl_developer_search` в схеме нет поля `conversationId` (`additionalProperties: false`), поэтому в эти два вызова идентификатор не отправлялся.

Часы на открытых страницах показывают 9 декабря 2026 (astro.com: `9-Dec-2026, 23:29 UT/GMT`; timeanddate: `Dec 9, 2026 at 6:27:32 pm` для Washington DC). Это время страницы, не дата журнала.

## Firecrawl log

| Инструмент | Запрос или URL | Что взято |
| --- | --- | --- |
| `firecrawl_search` | `astro.com ephemeris table zodiac signs timeanddate moon phases calendar astronomical events`. id `01a25d20-d174-75ff-bf34-2434ab0ae504` | Ссылки и выдержки: главная astro.com с таблицей Current Planets; индекс PDF `swepha_e.htm`; хаб `timeanddate.com/astronomy/`; чужие календари (astro-seek, moontracks, zodiacfutures) в выдаче, в разбор экранов не брались |
| `firecrawl_search` | тот же разговор, `includeDomains: www.astro.com, www.timeanddate.com`, запрос с `site:` и кавычками. id `01a25d21-0a17-773d-acf0-e74f2099ff5e` | Веб-результатов нет |
| `firecrawl_search` | `astro.com "Ephemeris" daily positions month table timeanddate.com moon phases "New Moon" "First Quarter"`. id `01a25d21-61c3-7078-bc9c-51429b08c4f3` | Веб-результатов нет. URL эфемериды дальше взят со страницы Charts, а не из поиска |
| `firecrawl_developer_search` | `open source ephemeris calendar UI HTML table zodiac sign ingress moon phase week view component` | Репозиторий `hlh1000/Ephemeris2026` (HTML-приложение); `codebox/lunar-calendar` (генератор HTML, файл не открывался); документация freeastroapi и stellium; roxyapi — витрина компонентов, исходник не открывался |
| `firecrawl_developer_search` | `hlh1000 Ephemeris2026 index.html ephemeris table markup CSS day view` | README и заметки релизов: дневной вид, таблица месяца в GMT, касание строки, переключатель затмений и узла, колонка Speed/Decan/Tarot, подсветка дня GMT. Сам `index.html` этим вызовом не вернулся |
| `firecrawl_scrape` | `https://www.timeanddate.com/moon/phases/` markdown, mobile | Фазы текущей лунации, годовая таблица, календарь по месяцам, строка «No Black Moon…», сноска про жёлтую и синюю подсветку |
| `firecrawl_scrape` | `https://www.timeanddate.com/astronomy/sights-to-see.html` markdown, mobile | Хронологический список событий 2026–27, даты в заголовках, примечание «All dates are UTC» |
| `firecrawl_scrape` | `https://www.astro.com/` markdown + links, mobile | Current Planets без глифов знака в тексте; сетка Star Signs; ссылки на гороскопы и статьи. Прямой ссылки на эфемериду в списке links не было |
| `firecrawl_scrape` | `https://www.astro.com/swisseph/swepha_e.htm` markdown | Индекс PDF: год на шести страницах, два месяца на страницу; отдельные файлы ингрессов и фаз Луны. Сетка самого PDF здесь не нарисована |
| `firecrawl_scrape` | `https://www.timeanddate.com/moon/phases/` HTML, mobile, main content | Классы карточек, `tr.hl`, пустые `&nbsp;`, `select` года, предупреждение-permalink |
| `firecrawl_scrape` | `https://www.astro.com/swisseph/ae/2000/ae_2026.pdf` | Не таблица. Ответ: «Checking your browser...», title «One moment...», URL ушёл на `prep.cgi` |
| `firecrawl_scrape` | `https://www.astro.com/free/free_chart_e.htm` | Вход Charts: «9000 Years Ephemeris» и «Create a custom Ephemeris» («any time range, zodiac choice or selection of asteroids»). Ссылка формы: `genchart.cgi?gm=a3` |
| `firecrawl_scrape` | `https://api.github.com/repos/hlh1000/Ephemeris2026/contents/` | В `main`: `LICENSE`, `README.md`, `index.html` (94996 байт, sha `e2b8d95f6971e940f232793d8313c71875900ab7`) |
| `firecrawl_scrape` | `https://www.astro.com/cgi/genchart.cgi?gm=a3` | Заголовок «Extended Chart Selection - Create an Ephemeris». Тело: вход для нового профиля и «Please log in». Полей диапазона и зодиака в ответе нет |
| `firecrawl_scrape` | `https://raw.githubusercontent.com/hlh1000/Ephemeris2026/main/index.html` | Весь экран: разметка, CSS, шаг «1 Week», пустые строки списков, инициализация без `catch` |
| `firecrawl_scrape` | `https://www.timeanddate.com/moon/phases/usa/not-a-real-city-xyz` | HTTP 404. Title: «Unknown address usa/not-a-real-city-xyz – Please try to search below…». Поиск города и соседние города, ссылка Help. Таблицы фаз нет |
| `firecrawl_scrape` | `https://www.astro.com/` HTML, теги `table` и `img` | Строки Current Planets: `i.sym-su`, `i.sym-sagc title="Sagittarius"`, ретроградность буквой `r` в минутах |
| `firecrawl_scrape` | `https://www.astro.com/astrology/in_kd1_ari_e.htm` | Снова «Checking your browser...» / «One moment...». Текст статьи Овна не прочитан |
| `firecrawl_scrape` | `https://www.timeanddate.com/moon/phases/`, тег `link` | Стили: `global_v58.css`, `tpl_banner_v22.css`, `citypages_v57.css`, `citysm_v32.css` на `c.tadst.com` |
| `firecrawl_scrape` | `https://c.tadst.com/com/common/v/citypages_v57.css` | В вернувшемся фрагменте (10528 знаков) есть `.table tr.hl{background:#fdf9ea}`. Селекторов `.moon-phases` и `.hl-b` в этом фрагменте нет |
| `firecrawl_scrape` | `https://c.tadst.com/com/common/v/citysm_v32.css` | Правила `.moon-phases` и `.moon-phases-card`, `.tb-scroll` при `max-width:400px`. `.hl-b` нет |
| `firecrawl_scrape` | `https://www.timeanddate.com/astronomy/sights-to-see.html` HTML, теги `h2`, `h3`, `article` | Год в `h2`, событие в `h3`: дата в `span.text-color-link--active`, название в `a.tad-link` |

## Три слоя по каждому экрану

### 1. astro.com, положения на момент

Экран: `https://www.astro.com/` (ответ открылся как `https://www.astro.com/horoscope`). Снято 2026-12-10, на странице дата `9-Dec-2026, 23:29 UT/GMT`.

Визуал. Внизу главной таблица «Current Planets». В строке: глиф тела, имя, градус, глиф знака, минуты и секунды, склонение (`22s53`, `12n04`). У Сатурна, Урана, Нептуна, True Node и Хирона к секундам приписана буква `r` (`55'55"r`). Над таблицей та же страница ведёт в Daily Horoscope, Free Horoscopes, Charts and Calculations и в сетку из двенадцати знаков (картинка и имя: Aries … Pisces). Глифы знака в текстовом снимке пропадали; в HTML они есть.

Логика. Таблица показывает один момент UT/GMT, не неделю и не список событий. Знак в строке уже посчитан, отдельного выбора знака перед таблицей нет. Пустой строки планет на этом снимке нет: перечислены Солнце, Луна, Меркурий, Венера, Марс, Юпитер, Сатурн, Уран, Нептун, Плутон, True Node, Хирон. Ошибки расчёта на странице нет. Рядом ссылка «Chart of the moment» на `chart.cgi?lang=e&act=chm`. Ссылка «Explanations of the symbols» ведёт на `in_signs_e.htm`; эта страница не открывалась.

Код.

```html
<div class="hptit">Current Planets</div>
<div class="pladate">9-Dec-2026,&nbsp;23:29
  <a href="https://www.astro.com/horoscope#" id="utmod_btn">UT/GMT</a>
</div>
```

Строка Солнца: `i.sym-su` (`title="Sun"`), градус в `td.txt8p`, знак `i.sym-sagc` (`title="Sagittarius"`), минуты `54'16"`, склонение `td.zodtx.declin`. Строка Сатурна: `i.sym-sa`, знак `i.sym-aric` (`title="Aries"`), минуты `55'55"r`. Подвал: `td.plafoot`.

CSS этих классов (`plahead`, `sym-sagc`, `txt8p`) в этом проходе не скачивался. Правило цвета и шрифта глифа: N/A, причина — в ответе был фрагмент таблицы, не таблица стилей astro.com.

### 2. astro.com, вход в эфемериду

Экраны: `https://www.astro.com/free/free_chart_e.htm`, `https://www.astro.com/swisseph/swepha_e.htm`, `https://www.astro.com/cgi/genchart.cgi?gm=a3`, попытка `https://www.astro.com/swisseph/ae/2000/ae_2026.pdf`.

Визуал. Страница Charts показывает две карточки. «9000 Years Ephemeris»: печатные PDF с 5000 BCE по 3999 CE, плюс эфемериды затмений и ингрессов Луны. «Create a custom Ephemeris»: текст «Create an ephemeris for any time range, zodiac choice or selection of asteroids». Индекс PDF озаглавлен «Swiss Ephemeris for 9000 years» и говорит, что файл одного года печатается на шести страницах, два месяца на страницу; в файле Солнце, Луна, Меркурий, Венера, Марс, Юпитер, Сатурн, Уран, Нептун, Плутон, True Node, Mean Node, Хирон, Lilith. Отдельный блок «Moon Ingresses and Phases». Сама сетка PDF не показана: загрузка `ae_2026.pdf` вернула страницу «Checking your browser...». Форма своей эфемериды без сессии показала только «Enter birth data and create a user profile» и «Please log in».

Логика. С главной путь к эфемериде идёт через Charts, не через сетку знаков. Выбор знака как шаг перед неделей на открытых страницах не появился: слова «zodiac choice» стоят в описании карточки, а контрол зодиака в HTML формы не пришёл. Пустой недели нет. Ошибки расчёта нет. Есть заглушка входа и заглушка проверки браузера. Год с пометкой `j` (пример страницы: `1500j`) индекс относит к юлианскому календарю, остальные годы — к григорианскому. Это правило подписи файлов, не экран недели.

Код. Ссылки со страницы Charts: `https://www.astro.com/swisseph/swepha_e.htm` и `https://www.astro.com/cgi/genchart.cgi?gm=a3`. Разметки полей «time range» и «zodiac choice» в ответе `genchart.cgi?gm=a3` нет.

N/A для слоя кода самой таблицы эфемериды astro.com. Причина: отданный продукт — PDF, а запрос PDF вернулся HTML-заглушкой «One moment...» без строк положений. CSS и состояние расчёта этой таблицы не из чего цитировать.

### 3. timeanddate, фазы Луны

Экран: `https://www.timeanddate.com/moon/phases/`. Снято мобильным снимком. Место на странице: Washington DC. Отдельный URL места: `https://www.timeanddate.com/moon/phases/usa/washington-dc` (ссылка в жёлтом предупреждении «Permalink for Washington DC»).

Визуал. Сверху картинка Луны 120×120 с `scripts/moon.php?i=0.009&p=5.749&r=5.393`, подпись «Moon: 0.8%» и имя фазы «Waxing Crescent» со ссылкой на ночь 9–10 декабря. Справа от этого на широкой вёрстке, в том же блоке `bk-focus`, таблица: Current Time, Moon Phase Tonight, First Quarter как Next Phase (`Dec 17, 2026 at 12:42 am`), New Moon как Previous Phase (`Dec 8, 2026 at 7:51 pm`). Ниже карта с булавкой. Затем четыре карточки лунации «Dec 8, 2026 – Dec 30, 2026»: New Moon, First Quarter, Full Moon, Third Quarter. У каждой SVG (`moon3.svg`, `moon4.svg`, `moon1.svg`, `moon2.svg`), дата и местное время. У Full Moon дополнительная строка «Cold Moon». Дальше выбор года и широкая таблица лунаций: Lunation, New Moon, First Quarter, Full Moon, Third Quarter, Duration. Текущая лунация 1286 и строка декабря в календаре помечены `tr.hl`. Сноска говорит: текущий цикл подсвечен жёлтым, особые события — синим. Особые ячейки несут `title` («Micro New Moon», «Super Full Moon», «Total Lunar Eclipse») и класс `hl-b`. Календарь года: строка месяца и в ячейке числа с иконками 11×11, у иконки `title` с полным временем. Список «Special Moon Events in 2026» кончается пунктом «No Black Moon in Washington DC in 2026».

Логика. Показан один наблюдатель и один год. Интервал карточек — текущая лунация, не календарная неделя. Знак зодиака нигде не выбирается и в этих блоках не подписан. Год меняется `select` (опции 2006–2046, выбрано 2026) и кнопкой Go; у поля placeholder «Enter or Select Year». Пустые ячейки есть у лунации 1274: New Moon и First Quarter — `&nbsp;`, Full Moon и Third Quarter заполнены (3 и 10 января). Это фазы, которые не попали в показанный год, а не пустая неделя. Отдельной фразы «событий нет» для недели нет. Явное отсутствие одного типа события написано строкой про Black Moon и остаётся внутри непустого списка. Узкий экран: над таблицей «Scroll right to see more». Ошибка места, не расчёта: `.../moon/phases/usa/not-a-real-city-xyz` отдаёт 404 и title «Unknown address usa/not-a-real-city-xyz – Please try to search below…», поиск «lunar timetables», подсказки Newport, Narragansett, Warwick, Fall River, New Bedford и ссылку `moon/phases/help`. Фаз на этой ошибке нет.

Код. Карточка:

```html
<div class="moon-phases">
  <div class="moon-phases-card">
    <h3><a href="https://www.timeanddate.com/astronomy/moon/new-moon.html">New Moon</a></h3>
    <img class="moon-phases-card__img" src="https://c.tadst.com/gfx/moon3.svg" width="300" height="150">
    <div class="moon-phases-card__date">December 8</div>
    <div class="moon-phases-card__time">7:51 pm</div>
  </div>
</div>
```

Текущая лунация: `<tr class="hl"><th class="one">1286</th>…`. Декабрь в календаре: второй `<tr class="hl">`. Пустые ячейки лунации 1274: `<td class="tr sep">&nbsp;</td><td class="tr">&nbsp;</td>` дважды перед Full Moon. Процент: `<span id="cur-moon-percent">0.8%</span>`. Время: `<td id="smct">`.

CSS, `citysm_v32.css` (в снимке подчёркивания имён были экранированы markdown; селекторы совпадают с классами HTML):

```css
.moon-phases{border-left:1px solid #ccc;display:flex;flex-wrap:wrap;justify-content:space-between}
@media only screen and (max-width:540px){.moon-phases-card{flex:1 0 50%;padding:12px 0}}
@media only screen and (max-width:320px){.moon-phases-card{flex:100%}}
.moon-phases-card__date,.moon-phases-card__extra,.moon-phases-card__time{color:#777;font-weight:700;padding:6px 0;text-align:center}
.moon-phases-card__img{max-width:100px}
```

При `max-width:400px`: `.tb-scroll{border-right:5px dotted #ddd;max-width:480px;overflow:scroll;padding:15px 0 30px;position:relative}`.

Жёлтая подсветка, `citypages_v57.css`: `.table tr.hl{background:#fdf9ea}`.

CSS для `.hl-b` (синяя подсветка из сноски): N/A. Причина — в скачанных фрагментах `citypages_v57.css` и `citysm_v32.css` селектора `.hl-b` нет. Цвет из текста сноски не подставлялся.

Состояние: год в `select`/`input[name=year]`, текущая лунация и текущий месяц календаря классом `hl` прямо в HTML, особые события классом `hl-b` и `title`. Отдельного клиентского состояния «неделя» нет.

### 4. timeanddate, список астрономических событий

Экран: `https://www.timeanddate.com/astronomy/sights-to-see.html`. Заголовок страницы: «Astronomical Events 2026–27».

Визуал. Список идёт по времени вперёд. Год — заголовок второго уровня (`2026`, затем `2027`). Событие — заголовок третьего уровня: дата, затем название-ссылка. У строки есть картинка и короткий текст. Примеры открытого куска: `Dec 9: Micro New Moon`, `Dec 14/15: Geminid Meteors`, `Dec 21: December Solstice` («takes place at 20:50 UTC»), `Dec 22/23: Ursid Meteors`, `Dec 24: Super Cold Moon`. Внизу: «All dates are UTC, unless otherwise stated». Это не таблица положений и не выбор знака. Текст при событии объясняет, что видно на небе; отдельного гороскопа знака на этой странице нет.

Логика. Порядок фиксированный, от ближайшей даты страницы дальше в 2027. Пустой недели нет: декабрь 2026 заполнен, список не обрывается фразой «событий нет». Ошибки расчёта на успешном ответе нет. Часть дат — вилка суток (`Dec 14/15`), часть — один день. Время в UTC стоит в тексте не у каждой строки (у новолуния 9 декабря в карточке «00:51 UTC», у солнцестояния «20:50 UTC»).

Код.

```html
<h2>2026</h2>
<h3 id="dec">
  <span class="text-color-link--active">Dec 9:</span>
  <a class="tad-link tad-link--inline" href="https://www.timeanddate.com/astronomy/moon/new-moon.html">Micro New Moon</a>
</h3>
```

Дальше тот же шаблон у `Dec 14/15`, `Dec 21`, `Dec 22/23`, `Dec 24`. У января есть `h3 id="jan"`. CSS классов `text-color-link--active` и `tad-link` в этом проходе не скачивался.

N/A для CSS и для состояния ошибки или пустой недели. Причина: открыт один успешный статический список; правила этих классов и экран с пустым диапазоном не запрашивались, выдумывать их нельзя. В рекомендацию приёма «неделя как этот список» слой кода не кладётся: есть только разметка заголовка, без CSS и без поля состояния.

### 5. Открытый экран: Ephemeris2026

Репозиторий: `https://github.com/hlh1000/Ephemeris2026`. Файл: `https://github.com/hlh1000/Ephemeris2026/blob/main/index.html`, raw снят 2026-12-10, sha `e2b8d95f6971e940f232793d8313c71875900ab7`. Это один HTML-файл: дневные положения и месячная сетка. README описывает касание строки, данные Swiss Ephemeris по API и отдельную кнопку Tarot. Ниже цитируется эфемерида, не колода.

Визуал по разметке, не по придуманному макету. Два окна `.win` в колонке `.stack` шириной не больше 480px. Первое окно: строка даты `#t`, кнопки шага назад и вперёд, список шага, Calendar, Refresh, кнопки лунных аспектов, Enclosure и Planetary Aspects. Таблица: `#`, Planet, Position, заголовок `Speed/d` (`#modeColHdr`). Второе окно подписано «Ephemeris» и «[00:00 GMT]». В нём год, кнопка затмений, Refresh, ряд месяцев `#monthPills` и таблица `.grid-tbl`: колонка Day и колонки тел. Календарь выбора даты — сетка `.cal-days` из семи колонок. Знак в месячной сетке — верхний индекс `.sgn` с кратким именем, не отдельный экран выбора знака.

Логика.

Положения на момент. `viewDate` стартует как `new Date()`. Шаг читает `#unit` и прибавляет миллисекунды: час `3600000`, день `86400000` (выбран в разметке), неделя `604800000`. `step(dir)` сдвигает `viewDate` и вызывает `renderAll()`. Заголовок даты пишет локальную строку и хвост `(GMT: HH:MM)` из `toISOString()`. Положения первой таблицы собирает `buildPrimaryRows`; в конец добавляется строка Rising (ASC) из `ascendantGMT(viewDate, coords.lat, coords.lon)`. Пока скрипт не дошёл до отрисовки, в `#r` лежит текст «Initializing Swiss Ephemeris...», в `#mr` — «Waiting for ephemeris...».

Месяц, не неделя. Сетка строится по дням 1…последний день месяца, момент каждого дня `00:00:00` UTC. Смещение месяца: `MONTH_OFFSETS = [-6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5]`. Подпись кнопки — короткий месяц и двузначный год в UTC. Сегодняшняя строка получает класс `today-row`, выбранная касанием — `tapped-row` и `data-day`. Знак в ячейке пишется, если он сменился относительно предыдущего дня этого тела; у первого дня месяца `prevSigns` пустой, поэтому знак пишется у всех. Касание строки ставит `.sgn-tap` с глифом и кратким знаком. Станция: если скорость сменила знак, в ячейку попадает `<span class="stn">R</span>` или `D`. Год сетки — `#gridYearSel`, диапазон 1900–2200.

Список событий по времени. Таблица аспектов закрыта, пока нет класса `open`. Колонки: Pair, Aspect, Time. `computePlanetToPlanetSchedule(viewDate, 2, 10)` — два прошедших и десять следующих относительно `viewDate`, не календарная неделя. Прошедшие строки получают `p2p-past`, последняя прошедшая — `p2p-divider`. Пустой результат: одна строка «No planet-to-planet aspects found». Лунные аспекты при пустом списке: «No lunar aspect within 30d», предыдущий и следующий блоки очищаются. Enclosure при пустом списке: «No tight enclosure between Mars and Saturn» и «No tight enclosure between Venus and Jupiter» в `.enclosure-none`. Это пустые результаты расчёта для открытой панели, не пустая неделя календаря.

Выбор знака. Отдельного `select` знака нет. `SIGN_ABBR` и `SIGN_FULL` — массивы для вывода уже посчитанной долготы (`splitLon`: `signIdx = floor(degInZodiac / 30)`). Краткая форма положения: `Ari 00°00′` через `fmtSwapped`.

Ошибка. Вокруг `const swe = new SwissEph(); await swe.initSwissEph();` нет `catch`. Если инициализация бросит исключение, обработчика с текстом ошибки в файле нет: на экране останутся строки «Initializing Swiss Ephemeris...» и «Waiting for ephemeris...». Это чтение файла, не увиденный сломанный прогон. Геолокация: при отказе колбэк пустой, `coords` остаётся `{ lat: 34.1478, lon: -118.1445 }`, сообщение об ошибке не пишется. `localStorage` для темы обёрнут в `catch`, который молча ставит тему `t-minimal`. Это не ошибка эфемериды.

Код. Шаг недели, строки 433–437 и 2232–2237:

```html
<select id="unit" aria-label="Time step">
  <option value="3600000">1 Hour</option>
  <option value="86400000" selected>1 Day</option>
  <option value="604800000">1 Week</option>
</select>
```

```js
function step(dir) {
  const ms = Number(document.getElementById("unit").value);
  viewDate = new Date(viewDate.getTime() + dir * ms);
  calYear = viewDate.getUTCFullYear();
  calMonth = viewDate.getUTCMonth();
  renderAll();
}
```

Пустые и начальные состояния: строка 472 `#r` «Initializing Swiss Ephemeris...»; строка 518 `#mr` «Waiting for ephemeris...»; строки 669–670 инициализация без `catch`; строки 1802–1803 пустая таблица аспектов; строки 1567–1570 пустые лунные аспекты; `renderGroup` пишет `.enclosure-none`, если `items.length` равен нулю.

Знак в сетке, строки 2077–2089: если строка не выбрана и `changedSign`, в ячейку добавляется `<span class="sgn">${abbr}</span>`; градус в знаке пишется всегда (`degInSign` без знака, кроме смены и касания).

CSS того же файла: строка 36 `.stack{max-width:480px;margin:0 auto;...}`; строки 181–185 `.sgn` — `font-size:0.65em; vertical-align:super; font-weight:600; opacity:.86`; строка 77 `.enclosure-none{font-size:12px;opacity:.75}`; строка 144 `.witness-empty{font-size:13px;opacity:.75;padding:2px 4px}`; строка 245 календарь `repeat(7,1fr)`; строка 270 `body.t-minimal tr.today-row td{background:var(--today-bg)!important;...}`. `--today-bg` задан в `:root` как `hsla(var(--hue),72%,68%,0.24)`.

Состояние, которое реально лежит в скрипте: `viewDate`, `calYear`, `calMonth`, `gridYear`, `selectedMonthOffset`, `tappedDay`, `zoomMode`, `eclipseMode`, `lunarAspectOpen`, `p2pAspectOpen`, `enclosureOpen`, `colMode` (цикл speed → decan → card → witness → hardAngle), `coords`. Класс `open` показывает панели. Класс `active` ставится нажатой кнопке.

## Implementation (code)

Выбранный приём показа недели, у которого есть слой кода: положения на момент, а неделя — шаг этого момента. Список событий по времени в том же файле есть, но его окно — два прошедших и десять следующих аспектов, не семь суток. Выбор знака в рекомендацию не входит.

- Репозиторий: `https://github.com/hlh1000/Ephemeris2026`
- Файл: `https://github.com/hlh1000/Ephemeris2026/blob/main/index.html`
- Raw: `https://raw.githubusercontent.com/hlh1000/Ephemeris2026/main/index.html`
- Дата доступа: 2026-12-10. Коммит дерева, с которого снят файл: sha `e2b8d95f6971e940f232793d8313c71875900ab7` (`main`, ответ GitHub API).
- Что взято:
  - селектор шага: `select#unit`, опция `value="604800000"` с текстом `1 Week` (строки 433–436);
  - состояние момента: переменная `viewDate`; функция `step` прибавляет к ней значение `#unit` (строки 2232–2237);
  - таблица момента: `tbody#r`, колонки Planet / Position / `#modeColHdr`; до расчёта текст «Initializing Swiss Ephemeris...» (строка 472);
  - месячная сетка положений на 00:00 GMT: `tbody#mr`, до расчёта «Waiting for ephemeris...» (строка 518); день — `tr[data-day]`, сегодня — класс `today-row`;
  - поле знака на выводе, не на входе: `SIGN_ABBR` (строки 529–532), `splitLon` → `abbr`, в сетке `span.sgn` только при смене знака (строки 2081–2082);
  - пустой список событий по времени в том же файле, не как неделя: `tbody#p2pBody`, текст «No planet-to-planet aspects found» (строки 1802–1803);
  - CSS телефона: `.stack{max-width:480px}` (строка 36).

Зависимость расчёта в том же файле, строка 527: `import SwissEph from 'https://cdn.jsdelivr.net/gh/prolaxu/swisseph-wasm@0.1.0/src/swisseph.js'`.

## Путь пользователя

Это только то, что видно на открытых экранах и в прочитанном файле. Цепочки «вход → выбор знака → неделя» на них нет.

astro.com. Вход — главная. На ней сразу таблица положений на один момент UT и отдельно сетка из двенадцати знаков со ссылками `in_kd1_*_e.htm`. Знак не фильтрует таблицу. Эфемерида открывается с Charts (`free_chart_e.htm`): либо индекс PDF на год (шесть страниц, два месяца на страницу), либо `genchart.cgi?gm=a3`. Второй адрес без сессии останавливается на входе в профиль. Неделя, пустая неделя и ошибка расчёта там не показаны. PDF 2026 в этом проходе не открылся: вместо страниц эфемериды пришла проверка браузера.

timeanddate, фазы. Вход — `/moon/phases/` с местом Washington DC. Дальше не знак, а год (2006–2046) и таблица лунаций. Ближний кусок — четыре карточки текущей лунации, 8–30 декабря 2026, не семь дней. Пустое место в таблице — лунация 1274, у которой New Moon и First Quarter выведены как `&nbsp;`, потому что эти фазы раньше показанного года. Отдельное отсутствие названо в списке: «No Black Moon in Washington DC in 2026», список при этом не пуст. Ошибка, которую удалось открыть, — неизвестный город: HTTP 404, заголовок «Unknown address…», поиск города и соседние города, без фаз. Это не ошибка расчёта эфемериды.

timeanddate, события. Вход — `sights-to-see.html`. Дальше год и даты в заголовках, без выбора знака и без шага недели. Декабрь 2026 на открытой странице не пустой. Ошибки на этом ответе нет.

Ephemeris2026. Вход — одна страница. Дата уже стоит (`viewDate`), шаг по умолчанию «1 Day», рядом в том же списке «1 Week». Календарь выбирает день, месяц и год (1900–2200), не знак. Месячная сетка листается кнопками месяцев от −6 до +5 относительно месяца `viewDate`. Пустой недели в разметке нет. Пустыми бывают панели, которые пользователь открыл и расчёт ничего не нашёл: аспекты планет, лунные аспекты за 30 дней, enclosure. До готовности WASM таблицы держат «Initializing Swiss Ephemeris...» и «Waiting for ephemeris...». Отдельной строки «ошибка расчёта» в файле нет; `initSwissEph` не обёрнут в `catch`.

## Чего не брать (журнальный гороскоп без расчёта)

На главной astro.com рядом с таблицей положений стоят другие входы, и это не эфемерида. Снято с той же страницы 2026-12-10:

- блок Daily Horoscope и ссылка на подписку `pr_hkonl_e.htm`, текст «Your individual topics for each day»;
- Free Horoscopes;
- «Transits of the Year» как отчёт Robert Hand, не как таблица долгот;
- лента журналов (The Evolving Astrologer, FAA Journal, The Mountain Astrologer, The Astrological Journal) со статьями;
- сетка Star Signs: двенадцать ссылок вида `https://www.astro.com/astrology/in_kd1_ari_e.htm`. Статья Овна в этом проходе не прочитана: URL вернул «Checking your browser...». По самой главной видно только то, что знак ведёт на отдельную страницу `in_kd1_*`, а не в таблицу Current Planets.

Список `sights-to-see.html` тоже не копировать как гороскоп знака: у события есть дата и часто время UTC, но абзац — пояснение для наблюдения, не положение тела. Кнопку Tarot и текст «All 78 cards drawn / Tap Refresh to shuffle» в `index.html` (строки 660–664) к эфемериде не относить: это отдельный список в том же файле.

## Пробелы

- Поиск Firecrawl дважды вернул пустой `web` (id `01a25d21-0a17-773d-acf0-e74f2099ff5e` и `01a25d21-61c3-7078-bc9c-51429b08c4f3`). Интерактивная форма astro.com найдена ссылкой со страницы Charts, не поиском.
- PDF `ae_2026.pdf` и страница знака Овна упёрлись в «Checking your browser...». Колонки, пустые клетки и ретроградные пометки печатной эфемериды не увидены. Известно только описание индекса: год, шесть страниц, два месяца на страницу, состав тел.
- Поля «time range» и «zodiac choice» у своей эфемериды astro.com не пришли: `genchart.cgi?gm=a3` показал вход в профиль.
- CSS `.hl-b` timeanddate не найден в скачанных фрагментах. Синий цвет из сноски не подтверждён правилом.
- CSS классов Current Planets (`sym-sagc`, `plahead`) и классов списка событий (`tad-link`) не скачивался.
- `codebox/lunar-calendar` и документация freeastroapi всплыли в поиске кода; их файлы не открывались, в слои экранов не входят.
- Пустая календарная неделя и сообщение об ошибке расчёта на открытых экранах не встретились. Близкие наблюдаемые состояния перечислены выше и не подменяют собой эти два экрана.
- Живой прогон `index.html` в браузере не делался. Слой кода — цитата файла, не скриншот отрисованной недели.
