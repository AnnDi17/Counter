# Прогноз на неделю

Страница считает небо гражданской недели и начинает с вывода про воздух: где ему холоднее или влажнее и где всему, что растёт, труднее или легче. Это общее состояние воздуха, не температура на градус и не разбор одного человека.

## Локальный запуск

Из каталога `week-sky`:

```bash
npm install
npm test
npm run dev
```

`npm run build` собирает статические файлы в `dist`.

## Telegram

Страница открывается в Telegram как HTTPS URL кнопки меню. Адрес задаётся через @BotFather командой `/setmenubutton` (или Bot Settings > Menu Button). Токен бота на страницу не кладётся.

## Исследование

- [01-ephemeris.md](../docs/week-forecast/01-ephemeris.md)
- [02-method.md](../docs/week-forecast/02-method.md)
- [03-telegram.md](../docs/week-forecast/03-telegram.md)
- [04-ui-research.md](../docs/week-forecast/04-ui-research.md)
