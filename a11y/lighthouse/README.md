# Lighthouse — ЛР10

Категория Accessibility, Lighthouse 13.8.0, Chromium 159.0.8154.6. Дата: 11.12.2026. Сохранены настоящие HTML-отчёты Lighthouse и LHR JSON, без изменения оценок и содержания.

Сравниваются исходный код main `d85092f7f28cbef14a8707d5512760fef366a47c` (порт 3001) и исправленная версия `536f5d71c87a6e58b60f3aa08135dedd8a4984b2` (порт 3000). Исходная версия восстановлена через git archive и собрана с webpack; исправленная — исходная production-сборка Next.js. Код страниц при аудите не подменялся.

Проверены `/`, `/pets`, `/pets/1`, `/pets/new`, `/ai`, `/donate` в настольной конфигурации Lighthouse Desktop (1350 × 940) и мобильной конфигурации Mobile (412 × 823). На каждую версию приходится 12 проверок, всего 24. В Desktop использован `desktop-config.js` Lighthouse; Mobile использует стандартную конфигурацию.

Исходная главная получает 98, список питомцев — 96, остальные страницы — 100 в обоих режимах. После исправлений все страницы получают 100. Подробности и точные параметры среды находятся в LHR JSON, сводка — summary.json. Снимки before-desktop-pets.png и after-desktop-pets.png сделаны с подлинных HTML-отчётов.

Автоматическая оценка не заменяет ручную проверку. Lighthouse отдельно перечисляет 10 ручных проверок. Клавиатурные сценарии проверены в окне браузера; журнал сохранён в manual-check.md. VoiceOver/NVDA не запускались.

Для повторения нужен Lighthouse 13.8.0. Установка в отдельную папку:

```bash
npm install --prefix /tmp/lapki-lighthouse lighthouse@13.8.0
```

Запуск категории Accessibility через официальный CLI, например для локального приложения:

```bash
node /tmp/lapki-lighthouse/node_modules/lighthouse/cli/index.js http://localhost:3000/pets --only-categories=accessibility --preset=desktop --output=html --output=json --output-path=./pets-desktop
```

Для мобильного режима убрать `--preset=desktop`. При необходимости задать `CHROME_PATH` на установленный Chrome/Chromium. На macOS первая ручная проверка не требует скринридера: Tab → «Перейти к содержимому» → Enter → Tab → избранное → пробел → Tab → Enter.
