# Стек эфемериды для недельного расчёта в браузере

Дата доступа ко всем источникам ниже: 2026-12-10. Числа, которых нет в цитате или в выводе команды, в этот файл не внесены. Память модели источником не была.

## Решение

Считать в клиенте пакетом **`astronomy-engine` версии 2.1.19** (репозиторий cosinekitty/astronomy, автор Donald Cross). Лицензия в `package.json` и в шапке исходника — MIT. Внешних зависимостей нет: страница npm пишет «0 Dependencies», в `package.json` установленного пакета ключа `dependencies` нет, README требует обходиться стандартной библиотекой языка.

Это пакет для Mini App без сервера и без API-ключа. Официальный JavaScript-интерфейс Swiss Ephemeris на 2026-12-10 — не браузерная библиотека: Astrodienst публикует C-библиотеку с привязками Python (`pyswisseph3`) и Node.js (`swisseph3`); npm-страница `swisseph3` пишет, что аддон рассчитан только на Node.js и в браузере не работает. Лицензия Swiss Ephemeris — AGPL либо платная Professional License. Для клиента без сервера и без ключа выбран `astronomy-engine`.

Долгота для знака — не `EclipticLongitude`. Эта функция в JavaScript-комментарии названа гелиоцентрической и для Солнца бросает исключение. Геоцентрическая долгота даты берётся так:

- Солнце: `SunPosition(date).elon` — в документации «apparent geocentric true ecliptic coordinates of date».
- Луна: `EclipticGeoMoon(date).lon` — сферические координаты в системе, которую код называет ECT, true equinox of date.
- Планеты (Меркурий, Венера, Марс, Юпитер, Сатурн, Уран, Нептун, Плутон): `Ecliptic(GeoVector(body, date, false)).elon`. Флаг `false` — тот, который стоит в теле `PairLongitude` и в примере автора в issue 236. `GeoVector` при этом всегда учитывает время распространения света; отдельная поправка аберрации включается только при `true`.

Слова «tropical zodiac» в документации Astronomy Engine нет. Названная система — true ecliptic of date (в коде ECT), долгота от равноденствия даты. Совпадение с тропическим зодиаком западной астрологии следует не из README пакета, а из двух внешних формулировок: контракт JPL Horizons называет apparent ecliptic longitude of date «the tropical zodiac frame», а статья Wikipedia о сидерическом и тропическом зодиаке пишет, что в тропической системе 0° Овна совпадает с мартовским равноденствием. Нуль долготы в `EclipticCoordinates.elon` документация пакета отсчитывает «from the equinox».

## Источники

1. https://github.com/cosinekitty/astronomy — обзор, точность, список тел, «No external dependencies». Доступ 2026-12-10.
2. https://github.com/cosinekitty/astronomy/blob/865d3da7d8112bbc7911238052c6af4aaf877181/source/js/package.json — имя `astronomy-engine`, версия `2.1.19`, `"license": "MIT"`, поле `exports.import`. Доступ 2026-12-10.
3. https://www.npmjs.com/package/astronomy-engine — «2.1.19», «0 Dependencies». Доступ 2026-12-10.
4. https://github.com/cosinekitty/astronomy/blob/865d3da7d8112bbc7911238052c6af4aaf877181/source/js/README.md — справочник JavaScript, в том числе браузер. Доступ 2026-12-10.
5. https://github.com/cosinekitty/astronomy/blob/865d3da7d8112bbc7911238052c6af4aaf877181/source/js/esm/astronomy.js — реализации и JSDoc. Доступ 2026-12-10.
6. https://github.com/cosinekitty/astronomy/blob/865d3da7d8112bbc7911238052c6af4aaf877181/source/js/astronomy.d.ts — объявления TypeScript, которые попали в выдержки поиска. Доступ 2026-12-10.
7. https://github.com/cosinekitty/astronomy/blob/865d3da7d8112bbc7911238052c6af4aaf877181/source/js/astronomy.js — шапка MIT. Доступ 2026-12-10.
8. https://github.com/cosinekitty/astronomy/issues/236 — геоцентрическая долгота и конечная разность для ретроградности, комментарий cosinekitty от 6 Aug 2022. Доступ 2026-12-10.
9. https://github.com/cosinekitty/astronomy/issues/294 — пример ESM-импорта. Доступ 2026-12-10.
10. https://github.com/cosinekitty/astronomy/discussions/309 — автор указывает `EclipticGeoMoon` для эклиптической долготы Луны. Доступ 2026-12-10.
11. https://github.com/cosinekitty/astronomy/blob/master/source/python/README.md — короткая строка таблицы про `EclipticLongitude`, которая не говорит «heliocentric». Доступ 2026-12-10.
12. Контракт Alexandria, провайдер `ssd-jpl-nasa-gov`, capability `ephemerides/observer_ephemeris` (файл библиотеки `/library/education/ssd-jpl-nasa-gov/ephemerides/observer_ephemeris.md`). Публичного URL у текста контракта в ответе инструмента нет. Доступ 2026-12-10.
13. Живой ответ того же провайдера, Солнце, `2026-12-10T00:00:00Z`. `source_url` из ответа: https://ssd.jpl.nasa.gov/api/horizons.api?format=json&COMMAND=%2710%27&OBJ_DATA=NO&MAKE_EPHEM=YES&EPHEM_TYPE=OBSERVER&CSV_FORMAT=YES&CENTER=%27500%40399%27&TLIST=%272026-12-10%2000%3A00%3A00%27&TLIST_TYPE=CAL&TIME_DIGITS=SECONDS&ANG_FORMAT=DEG&QUANTITIES=%271%2C4%2C9%2C10%2C19%2C20%2C23%2C29%2C31%27 . Доступ 2026-12-10.
14. https://www.astro.com/swisseph/swephinfo_e.htm — лицензия, точность, привязки Python и Node.js. Доступ 2026-12-10.
15. https://www.npmjs.com/package/swisseph3 — «will not work in browsers», AGPL. Доступ 2026-12-10.
16. https://en.wikipedia.org/wiki/Sidereal_and_tropical_astrology — 0° Овна и мартовское равноденствие; знаки по 30°. Доступ 2026-12-10.
17. https://en.wikipedia.org/wiki/Equinox_(celestial_coordinates) — равноденствие как начало координат; equinox of date. Страница, на которую ссылается JSDoc `SunPosition`. Доступ 2026-12-10.
18. https://en.wikipedia.org/wiki/Apparent_retrograde_motion — видимое попятное движение. Доступ 2026-12-10.

Локальная установка, не источник положений, а проверка пакета: `/tmp/astro-check`, `astronomy-engine@2.1.19`, Node v22.23.5, npm 10.9.9. В репозиторий пакет не ставился.

## API

Имя пакета, лицензия, точка входа. Источники 2, 3, 7.

```json
"name": "astronomy-engine",
"version": "2.1.19",
"license": "MIT"
```

```text
"exports": {
  ".": {
    "require": "./astronomy.js",
    "import": "./esm/astronomy.js",
    "types": "./astronomy.d.ts"
  }
}
```

Шапка `astronomy.js`: «MIT License» и «Copyright (c) 2019-2025 Don Cross». JSDoc того же файла: `@license MIT`.

Подключение. Источники 4, 2, 9.

README JavaScript: «It supports client side programming in the browser, and backend use of Node.js.» Там же: «minified versions for the browser (`astronomy.browser.min.js`)».

В issue 294 приведён рабочий ESM-импорт: `import * as Astronomy from 'astronomy-engine';`. Контрольный запуск в `/tmp` использовал эту форму через `node --input-type=module` и разрешил её в `esm/astronomy.js` по полю `exports.import`. Отдельного прогона внутри браузера не было.

Внешние зависимости. Источники 1 и 3.

README: «No external dependencies! The code must not require anything outside the standard library for each language.» Страница npm: «0 Dependencies».

Тела, которые перечисляет исходник. Источник 5.

```javascript
Body["Sun"] = "Sun";
Body["Moon"] = "Moon";
Body["Mercury"] = "Mercury";
Body["Venus"] = "Venus";
Body["Earth"] = "Earth";
Body["Mars"] = "Mars";
Body["Jupiter"] = "Jupiter";
Body["Saturn"] = "Saturn";
Body["Uranus"] = "Uranus";
Body["Neptune"] = "Neptune";
Body["Pluto"] = "Pluto";
```

README (источник 1) в списке возможностей называет те же объекты: «the Sun, Moon, Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus, Neptune, and Pluto».

### Долгота: что является геоцентрической долготой даты

`EclipticLongitude` — гелиоцентрическая. Источники 4 и 5.

Заголовок справочника: `EclipticLongitude(body, date) ⇒ number`. Текст: «Calculates heliocentric ecliptic longitude of a body.» Дальше: «as seen from the center of the Sun», «in degrees from the true equinox of date», «always in the range [0, 360)». Параметр `body`: «A body other than the Sun.»

Тело функции:

```javascript
export function EclipticLongitude(body, date) {
    if (body === Body.Sun)
        throw 'Cannot calculate heliocentric longitude of the Sun.';
    const hv = HelioVector(body, date);
    const eclip = Ecliptic(hv);
    return eclip.elon;
}
```

Короткая строка таблицы в Python README (источник 11) звучит иначе: «EclipticLongitude | Calculates true ecliptic of date (ECT) longitude for a body.» Слова heliocentric там нет. Для браузерного пакета опираться на JS-комментарий и на тело функции, а не на эту строку.

Солнце. Источники 4 и 5.

Справочник: `SunPosition(date) ⇒ EclipticCoordinates`. «Returns apparent geocentric true ecliptic coordinates of date for the Sun.» «Geocentric means coordinates as the Sun would appear to a hypothetical observer at the center of the Earth.» «Ecliptic coordinates of date are measured along the plane of the Earth's mean orbit around the Sun, using the equinox of the Earth as adjusted for precession and nutation of the Earth's axis of rotation on the given date.»

В теле функции комментарий: «Correct for light travel time from the Sun. This is really the same as correcting for aberration.»

Поле долготы у возвращаемого объекта — `elon`. Класс `EclipticCoordinates` в том же справочнике: «elon | The ecliptic longitude of the body in degrees. […] The angle is measured starting at 0 from the equinox and increases up to 360 degrees.» Ось x: «oriented in the direction of the equinox.»

Объявление преобразования экватора J2000 в эклиптику даты. Источник 5.

```javascript
export function Ecliptic(eqj) {
```

JSDoc: «Converts a J2000 mean equator (EQJ) vector to a true ecliptic of date (ETC) vector and angles.» В коде строка: «Rotate from EQD to true ecliptic of date (ECT).» В кратком тексте написано ETC, в комментарии кода — ECT. Оба фрагмента приведены как есть.

Планеты и общий геоцентрический вектор. Источники 4, 5, 6, 8.

Справочник: `GeoVector(body, date, aberration) ⇒ Vector`. «Calculates geocentric (i.e., with respect to the center of the Earth) Cartesian coordinates in the J2000 equatorial system». «The position is always corrected for light travel time». «aberration | Pass `true` to correct for aberration, or `false` to leave uncorrected.»

Список тел в том же абзаце включает `Body.Sun`, `Body.Moon`, `Body.Mercury`, `Body.Venus`, `Body.Earth`, `Body.Mars`, `Body.Jupiter`, `Body.Saturn`, `Body.Uranus`, `Body.Neptune`, `Body.Pluto`.

Для Луны ветка `GeoVector` возвращает `GeoMoon(time)` и аргумент `aberration` не использует. `GeoMoon` — экваториальный вектор EQJ, не долгота.

Рецепт автора для эклиптической долготы, видимой от Земли (issue 236):

```javascript
const eclipticLongitude = Astronomy.Ecliptic(geoVector).elon;
```

В том же обсуждении вектор Солнца строился так: `Astronomy.GeoVector(Astronomy.Body.Sun, new Date(), false)`.

`PairLongitude` делает то же для пары тел. Объявление из `astronomy.d.ts` (источник 6):

```typescript
export declare function PairLongitude(body1: Body, body2: Body, date: FlexibleDateTime): number;
```

JSDoc: «Returns one body's ecliptic longitude with respect to another, as seen from the Earth.» «The angle is 0 when the two bodies are at the same ecliptic longitude as seen from the Earth.» «When the angle is 180 degrees, it means the two bodies appear on opposite sides of the sky». Диапазон: «[0, 360)». «Neither `body1` nor `body2` is allowed to be `Body.Earth`.»

Тело (источник 5):

```javascript
export function PairLongitude(body1, body2, date) {
    if (body1 === Body.Earth || body2 === Body.Earth)
        throw 'The Earth does not have a longitude as seen from itself.';
    const time = MakeTime(date);
    const vector1 = GeoVector(body1, time, false);
    const eclip1 = Ecliptic(vector1);
    const vector2 = GeoVector(body2, time, false);
    const eclip2 = Ecliptic(vector2);
    return NormalizeLongitude(eclip1.elon - eclip2.elon);
}
```

Луна для знака — `EclipticGeoMoon`, не `EclipticLongitude`. Источники 4, 5, 10.

Справочник: `EclipticGeoMoon(date) ⇒ Spherical`. «Calculates spherical ecliptic geocentric position of the Moon.» «The ecliptic angles are measured in "ECT": relative to the true ecliptic plane and equatorial plane at the specified time. This means the Earth's equator is corrected for precession and nutation, and the plane of the Earth's orbit is corrected for gradual obliquity drift.» Модель: «the Nautical Almanac Office's Improved Lunar Ephemeris of 1954», «E. W. Brown's lunar theories».

Класс, куда функция кладёт результат:

```javascript
class Spherical {
    constructor(lat, lon, dist) {
        this.lat = lat;
        this.lon = lon;
        this.dist = dist;
    }
}
```

Объявление (источник 6):

```typescript
export declare class Spherical {
    lat: number;
    lon: number;
    dist: number;
    constructor(lat: number, lon: number, dist: number);
}
```

Справочник: `lon` — «The longitude angle: 0..360 degrees.» Вызов в конце `EclipticGeoMoon`: `return new Spherical(eclip.elat, eclip.elon, moon.distance_au);`. Долгота знака Луны — поле `lon`.

В discussion 309 автор пишет вызвать `const eclip = Astronomy.EclipticGeoMoon(date);` именно как эклиптическую долготу Луны, в отличие от поиска узла.

`EclipticLongitude` для Луны считал бы гелиоцентрический угол от Солнца. Для знака это не то поле.

### Это тропический зодиак или нет

Документация пакета слова «tropical zodiac» не содержит. Она называет true ecliptic of date / true equinox of date и нуль «from the equinox» (источники 4 и 5). JSDoc `SunPosition` ссылается на https://en.wikipedia.org/wiki/Equinox_(celestial_coordinates).

Та страница (источник 17): «the equinox associated with the Sun's ascending node is used as the conventional origin of celestial coordinate systems and referred to simply as "the equinox".» Отдельный абзац «Equinox of Date»: «This reference frame is defined by the positions of the ecliptic and the celestial equator as of the date/epoch on which the position of something else (typically a solar system object) is being specified.»

Контракт наблюдательной эфемериды JPL (источник 12), раздел Returns: «apparent ecliptic longitude and latitude of date (the tropical zodiac frame)». Раздел When to use прямо называет задачу «the tropical ecliptic longitude of a planet (zodiac sign, ingress timing)». Поле строки в примере и в живом ответе — `ecliptic_longitude_deg`.

Wikipedia (источник 16): «sidereal and tropical are terms that refer to two different systems of ecliptic coordinates used to divide the ecliptic into twelve "zodiac signs". Each sign is divided into 30 degrees, making a total of 360 degrees.» Дальше: «tropical systems consider 0 degrees of Aries as always coinciding with the March equinox (known as the spring equinox in the Northern Hemisphere) and define twelve zodiac signs from this starting point».

Отсюда, без подмены терминов пакета: долгота ECT от равноденствия даты — тот угол, который контракт JPL называет тропическим зодиакальным кадром и который в западной тропической системе имеет нуль в мартовском равноденствии. Сидерический сдвиг (ayanamsa) пакет не документирует. В issue 236 его вычитал сам автор вопроса для ведического расчёта; ответ cosinekitty этот вычет в функцию библиотеки не превращает.

### Фазы Луны

Объявления, которые есть в выдержке `astronomy.d.ts` (источник 6):

```typescript
export declare function MoonPhase(date: FlexibleDateTime): number;
export declare function SearchMoonPhase(targetLon: number, dateStart: FlexibleDateTime, limitDays: number): AstroTime | null;
```

JSDoc `MoonPhase`: «A value in the range [0, 360) indicating the difference in ecliptic longitude between the center of the Sun and the center of the Moon, as seen from the center of the Earth.» Значения: «0 = new moon», «90 = first quarter», «180 = full moon», «270 = third quarter».

`SearchMoonPhase`: ищет момент, когда эта разность равна `targetLon` в диапазоне `[0, 360)`. Те же четыре имени для 0, 90, 180, 270. Возврат `AstroTime | null`, если фаза не попала в окно `limitDays`.

Класс четверти в справочнике JavaScript (источник 4):

```text
quarter | number | An integer as follows: 0 = new moon, 1 = first quarter, 2 = full moon, 3 = third quarter.
time    | AstroTime | The date and time of the quarter lunar phase.
```

`SearchMoonQuarter(dateStart)` — «Finds the first quarter lunar phase after the specified date and time.» В теле (источник 5) номер четверти считается так:

```javascript
export function SearchMoonQuarter(dateStart) {
    let phaseStart = MoonPhase(dateStart);
    let quarterStart = Math.floor(phaseStart / 90);
    let quarter = (quarterStart + 1) % 4;
    let time = SearchMoonPhase(90 * quarter, dateStart, 10);
```

Соответствие `quarter` и угла: 0 → 0° (новолуние), 1 → 90° (первая четверть), 2 → 180° (полнолуние), 3 → 270° (третья четверть). Это то же соответствие, что в таблице класса и в JSDoc `MoonPhase`.

`NextMoonQuarter` в справочнике: «Finds the next quarter lunar phase in a series.» JSDoc исходника: параметр `mq` типа `MoonQuarter`, возврат `MoonQuarter`. Комментарий в теле: «Skip 6 days past the previous found moon quarter to find the next one. This is less than the minimum possible increment. So far I have seen the interval well contained by the range (6.5, 8.3) days.» Строку `export function NextMoonQuarter` отдельной выдержкой поиск не показал; публичность функции видна по оглавлению README.

### Поиск корня

Справочник (источник 4): `Search(func, t1, t2, options) ⇒ AstroTime | null`. «Finds the time when a function ascends through zero.» Функция: «function(AstroTime) => number». «It is not required that t1 < t2; t1 > t2 allows searching backward in time.» Если в окне больше одного пересечения нуля, «ascending or descending», поиск может вернуть не первое событие или `null`.

В ESM-исходнике сигнатура реализации: `export function Search(f, t1, t2, options)`. Параметр в комментарии назван `func`, в коде — `f`.

`SearchOptions.dt_tolerance_seconds` (источник 4): «The number of seconds for a time window smaller than which the search is considered successful. […] Defaults to 1 second.»

Отдельная функция для долготы Солнца. Объявление (источник 6):

```typescript
export declare function SearchSunLongitude(targetLon: number, dateStart: FlexibleDateTime, limitDays: number): AstroTime | null;
```

Текст: «Searches for the moment in time when the center of the Sun reaches a given apparent ecliptic longitude, as seen from the center of the Earth». «`SearchSunLongitude` is more general in that it allows searching for arbitrary longitude values.» `targetLon`: «any value in the range [0, 360)». Именованные случаи в тексте: 0 — мартовское равноденствие, 180 — сентябрьское, 90 — северное солнцестояние, 270 — южное. Окно: `dateStart` раньше события, `dateStart + limitDays` позже; окно «within a few days».

Внутри (источник 5) это `Search` от разности долгот:

```javascript
function SearchSunLongitude(targetLon, dateStart, limitDays) {
    function sun_offset(t) {
        let pos = SunPosition(t);
        return LongitudeOffset(pos.elon - targetLon);
    }
    ...
    return Search(sun_offset, t1, t2, { dt_tolerance_seconds: 0.01 });
}
```

`LongitudeOffset` в этом файле объявлена без `export`:

```javascript
function LongitudeOffset(diff) {
    let offset = diff;
    while (offset <= -180)
        offset += 360;
    while (offset > 180)
        offset -= 360;
    return offset;
}
```

`SearchRelativeLongitude` — не геоцентрический аспект. Объявление (источник 6):

```typescript
export declare function SearchRelativeLongitude(body: Body, targetRelLon: number, startDate: FlexibleDateTime): AstroTime;
```

Справочник: «the relative ecliptic longitudes of the specified body and the Earth, as seen from the Sun». `targetRelLon = 0` — оппозиция верхней планеты или нижнее соединение Меркурия/Венеры. `targetRelLon = 180` — верхнее соединение. Диапазон `targetRelLon`: «(-180, +180]». Это долгота от Солнца, не разность двух геоцентрических долгот.

### Ретроградность

Готовой функции с именем retrograde или station в прочитанных разделах README, в выдержках `astronomy.d.ts` и в ответе автора нет. Поиск по индексу исходников на слово retrograde привёл к issue 236, а не к отдельной функции.

Определение видимого попятного движения (источник 18): «Apparent retrograde motion is the apparent motion of a planet in a direction opposite to that of other bodies within its system, as observed from a particular vantage point. Direct motion or prograde motion is motion in the same direction as other bodies.» Там же: «When a planet travels eastward in relation to the stars, it is called prograde. When the planet travels westward in relation to the stars (opposite path) it is called retrograde.»

Как это получает автор библиотеки из эклиптической долготы (источник 8), дословно по смыслу цитаты:

«One way to detect whether a planet is in prograde or retrograde movement is to calculate its ecliptic longitude as seen from the Earth at two slightly different times. For example, you can calculate its current ecliptic longitude and its ecliptic longitude one minute in the future.»

```javascript
const time1 = Astronomy.MakeTime(new Date());
const time2 = time1.AddDays(1/1440);   // time2 is one minute after time1
```

«Use those two times to calculate two ecliptic longitudes of the same planet. Then subtract the two ecliptic longitudes. If the ecliptic longitude is increasing (the difference is positive), the planet is in prograde motion. If the difference is negative, the planet is in retrograde.»

Одна минута в этой цитате — пример шага (`1/1440` суток), не порог скорости и не допуск библиотеки. Порога библиотека не задаёт. Станция в этих источниках отдельным словом не определена; смена знака этой разности и есть смена знака конечной разности эклиптической долготы, о которой просит задача. Момент смены ищется как корень этой разности через `Search`, который документирован только для восходящего нуля.

Автор в issue 236 не упоминает переход через 0°/360°. В том же исходнике `LongitudeOffset` сворачивает разность в интервал `(-180, 180]` перед тем, как по ней ищут нуль. Без такого свёртывания проход долготы через 0° даёт скачок около −360° и по буквальному правилу «отрицательная разность = ретроградность» выглядит как попятное движение. Это ограничение цитаты, не дополнительное правило.

## Точность

Что написано в README (источник 1), дословно по выдержке:

«Astronomy Engine is designed to be small, fast, and accurate to within ±1 arcminute. It is based on the authoritative and well-tested models VSOP87 and NOVAS C 3.1. These libraries are rigorously unit-tested against NOVAS, JPL Horizons, and other reliable sources of ephemeris data.»

Раздел о создании библиотеки: «Accuracy always within 1 arcminute of results from NOVAS.» «The solution I settled on was to truncate the VSOP87 series to make it as small as possible without exceeding the 1 arcminute error threshold.» Сравнение тестов: «against the NOVAS C 3.1 code operating on the DE405 ephemeris and other authoritative sources, including the JPL Horizons tool.»

Плутон той же страницей вынесен из VSOP87: «Pluto was a special case, because VSOP87 does not include a model for it. I ended up writing a custom gravitation simulator for the major outer planets to model Pluto's orbit. The results are verified against NOVAS and the model TOP2013.» Отдельной цифры дуги только для Плутона на этой странице нет. Общая формулировка ±1 arcminute относится ко всей библиотеке, как она написана в обзоре, где Плутон входит в список тел.

Луна считается не по VSOP87. JSDoc `EclipticGeoMoon` (источник 5): Improved Lunar Ephemeris of 1954, теория Брауна.

Swiss Ephemeris, для сравнения, не как источник положений планет на неделю (источник 14): «Precision: on average, the compressed ephemeris deviates from DE441 by only 0.04 to 0.21 milliarcseconds; the largest deviation is 1.7 milliarcseconds (Moon).» «Swiss Ephemeris 3, released on 4 December 2026, is based on the JPL ephemeris DE441.» Это более узкая заявленная ошибка, чем ±1 угловая минута у Astronomy Engine. Выбор клиента от этой разницы не меняется: `swisseph3` в браузере не запускается (источник 15).

Живое сравнение одного момента Солнца с JPL — в разделе «Живая проверка». Один момент не подтверждает формулировку ±1 arcminute для остальных тел.

## Как искать события недели

Окно недели — несколько суток. `SearchSunLongitude` прямо просит окно «within a few days» (источник 4). `Search` требует, чтобы в окне не было второго пересечения нуля, иначе возврат может быть не тем событием или `null`.

Ингрессия Солнца (долгота кратна 30°). Отдельной функции «ингрессия в знак» нет. `SearchSunLongitude` ищет любую заданную apparent ecliptic longitude Солнца в `[0, 360)`. Кратные 30° входят в этот диапазон как обычные значения `targetLon`. В тексте по имени разобраны только 0, 90, 180 и 270. Остальные кратные 30° документация знаками не называет; их ищут тем же вызовом, потому что допускаются произвольные долготы.

Ингрессия Луны и планет. Функции `SearchPlanetLongitude` в прочитанных страницах нет. Корень даёт общий `Search`: остаток строится так же, как внутренний `sun_offset` у `SearchSunLongitude`, то есть свёртка `(долгота(t) - цель)` в `(-180, 180]`. Долгота — геоцентрическая: для Луны `EclipticGeoMoon(t).lon`, для планеты `Ecliptic(GeoVector(body, t, false)).elon`. `LongitudeOffset` наружу не экспортирована, свёртку нужно повторить у вызывающего кода. `Search` находит только восходящий нуль. Пока долгота растёт, остаток `(λ − 30°·k)` через границу знака восходит. Если долгота убывает (ретроградная ингрессия), тот же остаток через границу нисходит, и `Search` по своему описанию этот корень не ищет. Библиотека отдельного поиска нисходящего нуля не документирует.

Мажорные аспекты 0°, 60°, 90°, 120°, 180°. Готовой функции аспекта нет. Геоцентрическая разность долгот — `PairLongitude(body1, body2, date)`. Документация сама именует 0° (одна эклиптическая долгота) и 180° (противоположные стороны неба). Углы 60, 90 и 120 в этом тексте не названы. Функция возвращает направленный угол `[0, 360)` и «increases in the prograde direction». Точное совпадение с углом A — нуль остатка `PairLongitude − A` после той же свёртки, что у `SearchSunLongitude`. Для A, отличного от 0 и 180, направление `body1` относительно `body2` даёт либо A, либо 360−A; это следствие диапазона, а не отдельная функция. `SearchRelativeLongitude` сюда не подставлять: она меряет Землю и планету от Солнца.

Фазы. На неделе: `SearchMoonQuarter` от начала окна, затем `NextMoonQuarter`, пока `time` не выйдет за конец окна. Номер четверти читать только как 0 новолуние, 1 первая четверть, 2 полнолуние, 3 третья четверть. Угол фазы в произвольный момент — `MoonPhase`.

Станции ретроградности. Функции нет. На каждом шаге конечная разность геоцентрической эклиптической долготы, как в issue 236: положительная разность — прямое движение, отрицательная — попятное. Станция — момент, когда эта разность меняет знак, то есть её нуль. `Search` берёт восходящий нуль: это смена с отрицательной разности на неотрицательную, выход из попятного движения. Вход в попятное движение — нисходящий нуль той же разности; документированного поиска нисходящего нуля нет. Шаг в одну минуту из issue 236 не записывать как порог. Допуск по времени у самого `Search`, если не передан `options`, — 1 секунда (`dt_tolerance_seconds`). Это допуск корня по времени, не порог скорости.

## Живая проверка

Контракт `observer_ephemeris` разрешает один момент без `stop`: «Omit for one row at start». Цель Солнца в контракте указана как `10`. Центр `399` — «Earth center (default)», «Geocentric by default». Запрос был один: `target` `"10"`, `center` `"399"`, `start` `"2026-12-10T00:00:00Z"`, без широты и долготы наблюдателя.

Ответ, выдержка: `center.site` = `GEOCENTRIC`, `center.id` = `399`, `center.name` = `Earth`, `target.id` = `10`, `target.name` = `Sun`, `rows[0].time_utc` = `2026-12-10T00:00:00Z`, `rows[0].ecliptic_longitude_deg` = `257.9262133`, `rows[0].ecliptic_latitude_deg` = `-0.0000593`. Workflow контракта в ответе: версия `1.1.0`. `source_url` — ссылка 13.

Локально, каталог `/tmp/astro-check`, пакет `astronomy-engine@2.1.19`:

```javascript
import * as Astronomy from 'astronomy-engine';
const date = new Date('2026-12-10T00:00:00Z');
const sun = Astronomy.SunPosition(date);
```

Вывод процесса:

```json
{"iso":"2026-12-10T00:00:00.000Z","elon":257.92608941790104,"elat":0.00005209083904366916,"jpl":257.9262133,"delta_deg":-0.0001238820989328815,"delta_arcsec":-0.44597555615837337,"delta_arcmin":-0.007432925935972889}
```

Долгота Солнца `SunPosition` на `2026-12-10T00:00:00.000Z`: **257.92608941790104°**. Число JPL на тот же момент: **257.9262133°**. Разность (пакет минус JPL), как её напечатал тот же процесс: **−0.0001238820989328815°**, то есть **−0.44597555615837337″** и **−0.007432925935972889′**. По модулю это меньше одной угловой минуты, то есть внутри формулировки README «within ±1 arcminute» для этого единственного момента Солнца.

Широты тот же запуск тоже напечатал: пакет `elat` = `0.00005209083904366916`, JPL `ecliptic_latitude_deg` = `-0.0000593`. Знаки разные. Почему — из прочитанных страниц не следует, и задача просила сравнить долготу.

## Пробелы

- Браузерный DOM не запускался. Проверен ESM-импорт того же пакета в Node.js 22.
- С JPL сравнено только Солнце и только один момент. Луна, восемь планет, фазы, ингрессии, аспекты и станции живым запросом не считались. Контракт позволял один контрольный запрос, он израсходован на Солнце.
- Расхождение широт Солнца по знаку не разобрано.
- Полный список `export` файла `astronomy.d.ts` целиком не вычитывался. Утверждение «готовой функции ретроградности нет» относится к README, к попавшим в выдержки объявлениям и к issue 236.
- Строка `export function NextMoonQuarter` в выдержках не показана. Функция есть в оглавлении JavaScript README и в JSDoc.
- `PairLongitude` и пример issue 236 передают в `GeoVector` флаг аберрации `false`. `SunPosition` отдельно компенсирует время света и в комментарии приравнивает это к аберрации. Какой из двух путей для планет ближе к полю JPL `ecliptic_longitude_deg`, одним солнечным `SunPosition` не проверено.
- Интервал конечной разности для станции документация не нормирует. Пример автора — одна минута. Порог скорости не задан и сюда не добавлялся.
- Старые имена `pyswisseph` и `swisseph` отдельными страницами npm не вычитывались. Официальная страница Astrodienst на дату доступа называет уже `pyswisseph3` и `swisseph3` (Swiss Ephemeris 3, релиз 4 December 2026).

## Чего не делать

- Не брать долготу знака из `EclipticLongitude`. Это угол от центра Солнца; для Солнца функция бросает «Cannot calculate heliocentric longitude of the Sun.»
- Не вычитать ayanamsa. Это сидерический сдвиг. Тропический нуль в прочитанных определениях совпадает с равноденствием даты, а не с неподвижной звездой.
- Не искать геоцентрические аспекты через `SearchRelativeLongitude`. Она сравнивает Землю и планету с Солнца.
- Не считать `Search` искателем любого корня. Документация: восходящий нуль.
- Не назначать порог скорости ретроградности. В источниках есть только знак конечной разности и пример шага в одну минуту.
- Не ставить в Mini App без сервера `pyswisseph` / `swisseph` / `swisseph3`. Страница Astrodienst: библиотека «written in C»; выбор лицензии — «GNU Affero General Public License (AGPL)» или «Swiss Ephemeris Professional License»; выбор нужен «before they distribute software containing parts of Swiss Ephemeris to others, and before any public service using their software is activated»; AGPL включает «the obligation to place their whole software project under the AGPL». Платная лицензия на той же странице: «The license costs CHF 700, is valid for 6 years». npm `swisseph3`: «This library is a C/C++ add-on designed for Node.JS only, it will not work in browsers, other JS engines or in any other environment that does not support native C/C++ add-ons made with Node's N-API.» Привязка Python на странице Astrodienst: `pip install pyswisseph3`.
- Не брать долготы с чужих гороскопных страниц. Положения в этом файле — только `SunPosition` пакета 2.1.19 и поле `ecliptic_longitude_deg` ответа JPL Horizons.
