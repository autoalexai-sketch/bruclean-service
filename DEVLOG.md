# DevLog — brucleanservice.pl

## 2027-01-01 — Новая услуга: чистка мебели (pranie tapicerki)

Решение владельца 01.01.2027: цены и минимальный заказ 200 zł утверждены, затем «публикуй». Новая страница uslugi/pranie-tapicerki.html, пункт в меню и подвале на 24 страницах, карточка на главной, услуга в форме (площадь для мебели скрыта), каталоге, sitemap, llms.txt и знаниях агента. Ссылки со страниц уборки и мойки окон. Цены на странице brutto, потому что услуга для частных клиентов; остальные цены сайта netto. Фото «до и после» ещё нет, чужие не использованы. Счётчик страниц в тестах: 61. Чат-бот и профиль Google не менялись.


## 2026-12-31 — SEO: внутренние ссылки и заголовок статьи о работах на высоте

Решение владельца 31.12.2026: «да» на три действия из еженедельного SEO-отчёта, одним PR. (1) Ссылки на uslugi/zabezpieczenie-przed-ptakami.html в блоке «Powiązane prace techniczne» страниц czyszczenie-rynien, mycie-elewacji и prace-wysokosciowe. До этого на страницу ссылалась только главная. (2) blog/prace-wysokosciowe-koszt.html: title/H1/og/JSON-LD теперь «Prace wysokościowe: rusztowanie czy alpinista — co się bardziej opłaca?». Раньше начало совпадало с blog/uslugi-wysokosciowe-krakow. Вариант «…cennik 2026» из отчёта отклонён: в статье нет цен, такой заголовок вводил бы в заблуждение. (3) odsniezanie-dachow и montaz-plotkow-sniegowych ссылаются на dla-biznesu/wspolnoty-mieszkaniowe и zarzadcy-nieruchomosci. На zarzadcy-nieruchomosci добавлены обе зимние услуги. Проверка: `npm run check` exit 0. Эффект в выдаче не измерен: Search Console недоступен.


## 2026-12-23 — T-033 · короткая форма заявки

Решение владельца 23.12.2026 («да», #125). Сразу видны услуга, имя, телефон и город. Площадь, дополнения, e-mail и комментарий открываются по «Dodaj szczegóły (opcjonalnie)». На 390 px до кнопки отправки было 1294 px, лимит в тесте теперь 700 px. Дополнения показываются только для подходящих услуг.

Исправлено: без движения ползунка в заявку уходило «ok. 150 m²», которых клиент не указывал. Теперь «nie podano», а справа цена за м². Имена полей и Worker `/lead` не менялись. Ошибка в e-mail внутри свёрнутого блока открывает блок. Проверки: `check:contact`, `check:consent`. Рост заявок не измеряется: аналитика на паузе.


## 2026-12-21 — VideoObject: uploadDate с часовым поясом

На uslugi/mycie-dachow.html и uslugi/mycie-elewacji.html `uploadDate` был датой без времени и часового пояса (`2026-12-13`). Теперь `2026-12-13T08:54:17+01:00` — время первого успешного деплоя GitHub Pages с этими видео (main `69a8b38`, deployment 8509230856, статус success 2026-12-13T07:54:17Z). check-site теперь требует у VideoObject дату-время ISO 8601 с часовым поясом; без исправления падает (exit 1). Остальные поля не менялись.


## 2026-12-20 — T-028 · продолжение #105, 16 статей

Общая форма без параметра выбирала kostka даже при запросе мойки крыши. В статьях теперь явно задан ключ услуги и доступна телефонная ссылка. В сравнении методов для брусчатки кнопка звонка раньше открывала форму. Теперь есть звонок и две отдельные ссылки на расчёт. Сохранены ссылки на страницы услуг. Chrome 390/1440, локальные HTML/CSS/JS, внешние запросы отключены. Проверка клавиатурой 66/66, tel: 32/32 без набора. Результаты касаются ветки, не заказов. До публикации сверить HEAD и CI, после повторить проверку на сайте.


## 2026-12-20 — T-028 · контакт из статьи о снегозадержателях

Ветка для проверки. Две ссылки из blog/plotki-sniegowe-na-dachu.html передают usluga=plotki в существующую форму. Добавлена ссылка для звонка. Статически сверены ключ и номер. Перед выпуском проверить выбор услуги на мобильном и ПК без отправки и звонка. После выпуска отдельно сравнить обращения и клики за сопоставимые периоды. Результат по заказам пока неизвестен.


## 2026-07-22 — Баг мобильного меню («вместо меню высвечивается номер телефона»)

### Симптом
На реальном телефоне и в инкогнито-вкладке при открытии мобильного меню (гамбургер) вместо полноэкранного меню появлялся оранжевый номер телефона поверх лого в шапке. Меню фактически не открывалось.

### Диагностика
1. Первая гипотеза — устаревший кэш CSS. Добавлен cache-busting (`?v=20260722`) ко всем стилям на всех 11 страницах. **Не помогло** — баг воспроизвёлся в свежей инкогнито-вкладке, кэш исключён.
2. Диагностика через DevTools пользователя (Device Toolbar, 400×568):
   - `getComputedStyle` подтвердил, что десктопная плашка с номером телефона корректно скрыта (`display:none`) на мобильном разрешении — это был не тот элемент.
   - `document.elementFromPoint(100, 40)` показал, что на этом месте реально рендерится `#mobile-menu` (открытое состояние, без класса `hidden`), но без эффекта позиционирования.

### Причина №1 — отсутствующие CSS-правила
`css/tailwind.min.css` — это **статическая, вручную собранная сборка Tailwind**, а не живой компилятор. Более ранний фикс мобильного меню (full-screen + scroll-lock) добавил в HTML классы `inset-x-0`, `top-20`, `overscroll-contain`, но соответствующие правила в CSS-файл добавлены не были — классы молча не работали. Из-за отсутствия `top-20`/`inset-x-0` `position:fixed`-блок меню не имел позиционирования и рендерился в случайном месте у шапки.

**Важный вывод:** любой новый Tailwind-класс, добавленный в HTML этого проекта, нужно вручную добавлять в `css/tailwind.min.css`, иначе он не будет работать — компилятор здесь не запускается автоматически.

Фикс: добавлены правила `.inset-x-0{left:0;right:0}`, `.top-20{top:5rem}`, `.overscroll-contain{overscroll-behavior:contain}`.
Коммит: `eabd949` — *Add missing utility classes (inset-x-0, top-20, overscroll-contain)*.

### Причина №2 — конфликт z-index с cookie-баннером
После фикса №1 меню стало открываться и позиционироваться правильно, но у первых посетителей (первая загрузка / инкогнито) поверх меню оставался виден только первый пункт «Oferta» — всё остальное перекрывал баннер cookie-согласия.

Причина: `#mobile-menu` имел `z-40`, а `#cookie-banner` (`fixed bottom-0 left-0 right-0`) — `z-50`. Баннер визуально лежал поверх открытого меню.

Фикс: z-index меню поднят до `z-[60]` (выше баннера) во всех 8 файлах, где есть `#mobile-menu` (index.html + 7 страниц `uslugi/*`), плюс добавлено CSS-правило `.z-\[60\]{z-index:60}`.
Коммит: `ebeca03` — *Fix mobile menu z-index so it renders above the cookie consent banner*.

### Причина №3 — backdrop-filter шапки ломал position:fixed
После фиксов №1 и №2 пользователь сообщил: меню стало «со скроллом и очень маленькое». Живой CSS-файл на сайте при проверке моими инструментами продолжал казаться «устаревшим» несколько часов подряд — расследование через GitHub API (`/deployments`, `/deployments/{id}/statuses`) показало, что GitHub Pages исправно задеплоил все коммиты (`state: success`) практически сразу после пуша. Значит проблема была не в деплое и не в CDN-кэше, а в моём собственном инструменте проверки (`web_fetch`), который стабильно отдавал устаревшую копию файла — важный урок: не доверять одному каналу проверки, если он единственный показывает расхождение с независимо подтверждённым состоянием (GitHub API).

Реальная причина: `<div id="mobile-menu">` физически находился **внутри** `<header>`, а `<header class="... backdrop-blur-md ...">` — то есть с CSS `backdrop-filter`. По спецификации CSS, `backdrop-filter` (как и `filter`/`transform`/`perspective`) у предка создаёт новый containing block для потомков с `position:fixed`. Из-за этого `top-20`/`inset-x-0`/`bottom-0` меню считались не от вьюпорта, а от ~80px-высоты самой шапки — меню схлопывалось в крошечный блок с внутренним скроллом.

Фикс: `<div id="mobile-menu">` вынесен из `<header>` наружу, сразу после `</header>`, без изменения содержимого/классов. Сделано во всех 8 файлах.
Коммиты: `56dd4ba` (index.html) и по одному на каждый файл `uslugi/*.html`, последний — `b09f4fc`.

### Затронутые файлы
- `css/tailwind.min.css`
- `index.html`
- `uslugi/czyszczenie-rynien.html`
- `uslugi/mycie-elewacji.html`
- `uslugi/mycie-kostki-brukowej.html`
- `uslugi/prace-wysokosciowe.html`
- `uslugi/malowanie-impregnacja.html`
- `uslugi/czyszczenie-przemyslowe.html`
- `uslugi/mycie-dachow.html`

### Favicon (22–23.07.2026)
На сайте отсутствовал favicon (не было ни файла, ни `<link rel="icon">`). Вырезан квадратный кроп логотипа-домика из `image_34e979.png`, сгенерирован PNG 64×64.

**Важный технический нюанс:** GitHub MCP-инструменты `create_or_update_file`/`push_files` в этой среде трактуют параметр `content` как обычный UTF-8 текст и не декодируют base64 — попытка запушить бинарный `.ico`/`.png` файл напрямую (даже в виде base64-строки) сохраняет в репозитории буквально текст base64, а не картинку. Решение: favicon встроен **inline как data-URI** прямо в `<link rel="icon" type="image/png" href="data:image/png;base64,...">` в `<head>` каждой из 11 страниц — отдельных бинарных файлов в репозитории нет и не нужно.
Коммит: `23ab2dc` (index.html) + по одному на остальные 10 страниц.

### Инфраструктура (контекст)
Хостинг — GitHub Pages за Fastly CDN (не Cloudflare; подтверждено заголовками `server: GitHub.com`, `via: 1.1 varnish`, `x-served-by`). Каждая edge-точка Fastly кэширует HTML/ассеты до ~10 минут (`cache-control: max-age=600`) — после пуша разным пользователям в разных регионах может на короткое время отдаваться разный контент.

### На будущее
Стоит перепроверить, не вносили ли другие недавние правки (Meta Pixel, cache-busting, UI/UX-аудит) новые Tailwind-классы, отсутствующие в `tailwind.min.css` — риск такой же silent-fail ошибки сохраняется при любой будущей правке HTML без синхронного обновления статического CSS.

### Montaż płotków śniegowych (26.10.2026)
Новая услуга по решению владельца.
- `uslugi/montaz-plotkow-sniegowych.html` — страница услуги по шаблону `czyszczenie-rynien.html` (Service + Breadcrumb + FAQPage JSON-LD).
- `blog/plotki-sniegowe-na-dachu.html` — статья + карточка в `blog/index.html`.
- Пункт «Montaż płotków śniegowych» добавлен в меню (desktop + mobile) и футер на 17 страницах, плитка — в «Pełny zakres usług» на главной.
- `images/uslugi/plotki/` — фото собственного монтажа (кропы без старого водяного знака LuxeClean).
- `sitemap.xml`, `llms.txt`, `README.md` обновлены.
- Проверено: все классы есть в `css/tailwind.min.css`, иконки — в `fontawesome-subset.css` (снежинки там нет → `fa-shield-halved`), JSON-LD парсится, локальные ссылки целы; Playwright 1440 и 390 px — без ошибок и горизонтального скролла.
- TODO вне репо: добавить услугу в Google Business Profile (список на главной подписан как совпадающий с GBP).

### Realizacje + nowe zdjęcia właściciela (26.10.2026, wieczór)
- `index.html` → suwak przed/po: +5 realizacji (`images/realizacje/ba/*`, 800×800 webp). Lokalizacje wybrane z listy obszaru działania na stronie (decyzja właściciela): Skawina, Wieliczka, Kraków ×2, Myślenice.
- `uslugi/montaz-plotkow-sniegowych.html` → galeria 4 zdjęć, płotki kratowe + haki śniegowe.
- `images/social/plan-2026-11.json` → zdjęcia właściciela zamiast powtórek (03, 10, 11, 13, 17, 18, 29.11), grafiki płotków na ostrzejszych zdjęciach, 2 nowe stories (odśnieżanie/sople, kostka przed/po).
- Wszystkie zdjęcia: logo LuxeClean → BruClean Service; kolaże z półprzezroczystym znakiem wodnym → tylko czyste fragmenty; zamazane tablice rejestracyjne i tablica wspólnoty; bez metadanych.
- Sprawdzone: walidator planu (30 dni, rotacja, głos), Playwright 1440/390 — wszystkie 11 pozycji suwaka ładują zdjęcia, bez błędów i poziomego scrolla.

### Strona „Mycie okien” (26.10.2026, wieczór)
- Decyzja właściciela: mycie okien nie reklamujemy w social media, ale na stronie zostaje. Zakres: zwykłe okna (mieszkania, domy, biura) + okna na wysokości z liny.
- Powód: w GSC zapytania „mycie okien…” trafiały na stronę główną (90 z 116 wyświetleń, 0 kliknięć) — title główną nie pasował do zapytania.
- `uslugi/mycie-okien.html` (Service/Breadcrumb/FAQ JSON-LD, bez cen za okno — wycena po zdjęciach/oględzinach), zdjęcie `images/realizacje/okna-1.webp`.
- Pozycja „Mycie okien” w menu (desktop + mobile) i stopce na 19 stronach; na głównej „Pełny zakres usług” → nowa strona; karta na stronie prace i artykuł o oknach na wysokości linkują do nowej strony.
- `sitemap.xml`, `llms.txt`.

## 2026-12-07 — BRUCLEAN AI-Ready Website 2027 — Stage 1

База работ — `main` на коммите `1fb27c5`.

- **TECH-001 / TECH-002.** На 37 страницах скрытым пикселям Meta внутри
  `noscript` добавлен пустой `alt`, а превью вложений AI-чата получает
  `Podgląd załączonego zdjęcia`. Параметры отслеживания и обработка фото
  сохранены. Побайтовое сравнение подтвердило только эти два изменения
  в каждом контентном HTML-файле.
- **TECH-003.** Актуализирован README со структурой, GitHub Pages, Cloudflare
  Workers, SEO-файлами и локальными командами проверки.
- **TECH-004.** В npm закреплены официальные пакеты Tailwind CSS 3.4.17 и
  3.4.19 по версиям из баннеров `css/home.css` и `css/tailwind.min.css`.
  Исходная конфигурация компиляции отсутствовала в репозитории. Общие
  настройки темы восстановлены по действующим стилям, для сборок используются
  отдельные списки HTML. Сборка учитывает пользовательские цвета, классы
  JavaScript, responsive-правила и мобильное меню. Встроенные стили страниц
  сохранены. Кандидаты генерируются в `.build/css/`. Наборы селекторов
  отличаются от действующих файлов, поэтому подключённые CSS сохранены.
- **TECH-005.** Workflow для PR с правами чтения запускает `npm ci` и
  `npm run check`. Проверяются HTML, внутренние URL и якоря, локальные
  изображения, `alt`, JSON-LD, canonical, sitemap и повторяемость CSS.
  Проверка HTML допускает один существующий шаблон Meta Pixel с `noscript`
  внутри `head`. Положение этого блока сохранено.
- **TECH-006 / TECH-007.** Локально пройдены статические проверки всех 37
  страниц и двух файлов верификации Google. Каждый кандидат CSS дважды
  собран из закреплённых зависимостей с побайтово одинаковым результатом.
  В Chromium на ширинах 390 и 1440 px на всех 37 страницах результаты
  сравнения выбранных элементов разметки и SEO с базой совпали. Проверены
  гамбургер-меню на 20 страницах, его позиционирование и порядок слоёв,
  cookie-баннер на главной, навигация, галерея, предпросмотр вложения,
  отправка сообщения чата и форма расчёта стоимости. Запросы к `/chat`
  и `/lead` перехватывались локально. Действующие Workers, внешние сервисы
  аналитики и продакшен в этом прогоне не проверялись. При пробной подстановке
  кандидата CSS на четырёх страницах обнаружены отличия в layout страницы
  услуги и страницы локализации на обеих ширинах.
- **Откат.** Пока PR открыт, достаточно закрыть его. Если этап будет принят,
  отменить коммиты этапа в обратном порядке в отдельной ветке с помощью
  `git revert` и открыть PR с откатом. Для squash-коммита достаточно одного
  `git revert`, для merge-коммита использовать `git revert -m 1`.

## 2026-12-07 — Stage 2C. Подготовка полного каталога Realizacje

Владелец визуально сверил фотографии и согласовал подготовку 12 кейсов.
В реестре зафиксировано визуальное подтверждение, а права на повторное
использование, привязка изображений к заказам и финальная приёмка остаются
отдельными условиями. Выпуск сейчас пуст.

Подготовлены 12 польских страниц и каталог, метаданные, контекстные ссылки
из услуг и статей и обновления sitemap и llms.txt в сборке выпуска.
Для проверки ссылки также рендерятся в локальном предпросмотре без
добавления черновиков в публичный сайт. На главной сохранены слайдер и
якорь, а неподтверждённые подписи места и детали заказов заменены.
Остальная география услуг сохранена.

Материалы для владельца, перечень URL и откат описаны в
`content/realizacje-release-review.md`. Польский блок для Business Agent
подготовлен отдельно в `content/business-agent-v1.1.md`.

## Stage 2C — финальная подготовка выпуска

Владелец подтвердил личное авторство 23 фотографий, право использования на
сайте и визуальное соответствие. Проверка не выявила различимых лиц,
читаемых номеров и точных адресов. Все 12 кейсов подготовлены к анонимному
выпуску без привязки к заказчикам и неподтверждённых технических фактов.
Для мойки окон сохранена подпись W trakcie prac.

Каталог, 12 страниц, навигация, sitemap на 50 URL и llms.txt включены
в Draft PR #61. Рабочие CSS и код интеграций сохранены. Слияние,
публикация и обновление Business Agent не выполнялись.

## Stage 3B — B2B i prace przy nieruchomościach

Dodano cztery strony Dla biznesu, nawigację, odnośniki kontekstowe,
sitemap i llms.txt. Właściciel potwierdził diagnostykę i lokalizację
nieszczelności dachów oraz prace związane z usuwaniem przecieków.
Dobór technologii i zakres naprawy podlegają indywidualnej ocenie.

Materiał do przyjęcia: content/stage-3b-review.md. Polski materiał
Business Agent v1.2 przygotowano do późniejszego wdrożenia. Nie zmieniano
formularza, analityki, czatu, Workers ani stylów produkcyjnych.

## Stage 3B+ — страницы технических услуг

Добавлены самостоятельные страницы диагностики и локализации
негерметичности крыш, устранения протечек и мелкого ремонта фасадов.
Услуги связаны с каталогом Oferta, меню, релевантными услугами и B2B.
Фотографии мойки не используются как свидетельство ремонта; для
Open Graph используется логотип. Sitemap содержит 57 контентных URL,
в том числе 14 страниц услуг. Business Agent v1.2 дополнен сценариями;
настройки активного агента сохранены.

### Дополнение к финальной приёмке Stage 3B+

Три заголовка технических услуг уточнены с указанием Kraków i Małopolska.
14 карточек страниц услуг отделены от двух ссылок на индивидуальные
запросы в каталоге Oferta. Маршруты прежние.

## 2026-12-11–18 — Сверка релизов, GEO и координации AIDT

Дата записи — 18.12.2026. Сводка восстанавливает историю по PR, Pages, Roadmap и Wiki. Релиз, независимая приёмка и начало работ учитываются раздельно.

- 11–12.12. GEO Pilot принят с ограничениями. Полный Benchmark ведётся отдельно. После поправок утверждён план A1 из 90 ячеек. Сбор зафиксирован в журнале, QC и приёмка остаются открытыми по T-017. Отдельный пострелизный блок Google AIO сохраняет свой SHA. Предварительные исследования конкурентов и источников опубликованы в PR #74. [Приёмка пилота](content/geo-pilot-acceptance.md) · [Протокол и поправки](content/geo-benchmark-operational-protocol.md) · [Журнал обмена](https://github.com/autoalexai-sketch/bruclean-service/wiki/AI%E2%80%90Exchange)
- 12–13.12. Вышли исправления цен и формулировок, FAQ по водостокам, калькулятор, видео, кейсы и страницы услуг. GA4 из #90 откачен #91, T-010 остаётся PAUSED. За усилением страницы фасадов в #92 последовало снятие неподтверждённых обещаний в #93. [Релизы](https://github.com/autoalexai-sketch/bruclean-service/pulls?q=is%3Apr+merged%3A2026-12-12..2026-12-13) · [Откат #91](https://github.com/autoalexai-sketch/bruclean-service/pull/91) · [PR #93](https://github.com/autoalexai-sketch/bruclean-service/pull/93)
- 15.12. T-018, PR #94, опубликован: Pages SUCCESS для `75f47022ceb3484aaaabc4d9e61c38ceb64d8f64`. Деплой подтверждён в документах сверки 18.12. Независимая приёмка остаётся открытой. [Деплой](https://github.com/autoalexai-sketch/bruclean-service/actions/runs/49584403287)
- 18.12. Согласованы статусы Wiki и Roadmap, исправлены переходы к страницам координации. [Roadmap #68](https://github.com/autoalexai-sketch/bruclean-service/issues/68) · [AI-Task-Queue](https://github.com/autoalexai-sketch/bruclean-service/wiki/AI%E2%80%90Task%E2%80%90Queue) · [Decision Timeline](https://github.com/autoalexai-sketch/bruclean-service/wiki/Decision-Timeline)

## 2026-12-20 — Realizacje: stronger visual catalogue (PR #106)

- Owner requested using Bzik's media archive to strengthen website photos and video. Current catalogue had 14 approved cases, one cover per card and no films.
- Phase 1: the generated catalogue presents 13 existing approved before/after pairs, 30 photographs including three anonymous bird-protection photos already published in PR #99, and two already-published service films (roof and facade). No new media binaries, client identities, case URLs or sitemap entries. Video controls, poster, preload=none; no autoplay. Published source pages are checked via content/realizacje-media.json.
- Tests: check:realizacje passed (14 registry entries, 15 review/release pages), check:css passed. Isolated local Chrome at 320/390/1440: 30/30 photos loaded, 13 pairs, correct CTA, no document overflow, no script errors, zero video requests before playback. Both videos played locally at 390. Windows full check: site checker reports the existing separator/canonical issue (8 errors); Linux CI required. No test weakened.
- Phase 2: Bzik inbox request `marketing/bzik/inbox/2026-12-20-realizacje-website-media.md` requests 8–12 distinct verified cases and a private export. Media rights, sequence and assignment per new case still require confirmation; no raw archive will be placed in public GitHub. Bzik's new media will come in a separate PR.
- Release 2026-12-22: Claude technical review and Scout QA (PASS WITH LIMITATIONS) on `e1225d0`; the owner approved the release. Merge SHA, Pages and production checks are recorded in PR #106 and Roadmap #68.

## 2026-12-20 — Stage 7 WebMCP read-only pilot (PR #103)

- Four browser-native tools, 19 static offer options, real source and quote links; no personal data, network calls, bookings or submissions.
- Five offline tests passed. Native Chrome 159.0.8154.59 isolated smoke passed with flag enabled; the ordinary browser retained the form with flag disabled. Existing Windows check-site baseline reproduces the same path/line-ending failures; Linux CI and independent review remain required.
- See content/stage-7-webmcp-pilot.md for the scope, limitations, and next acceptance steps. No deployment or production change.

- Follow-up 2026-12-20: Scout found incomplete public metadata accepted by the pilot. 24 negative cases added, 21 reproduced failures before fix; all 29 offline tests pass after strict public metadata validation. Native Chrome 159 smoke passes again. Source links corrected to the actual homepage JSON-LD. Repeat independent QA pending; no deployment.

- 2026-12-21: PR #103 reconciled with merged service catalog #104 and latest main. Generated browser route mapping from `content/services.json`, with staleness check in npm/CI, exact tool output parity, catalog-driven native test and Oferta fallback for services without a dedicated page. Owner requested fix and necessary releases; fresh QA and CI on the exact new HEAD still required before acceptance. No production change in this draft.

- Candidate author verification: generated route check PASS; offline WebMCP tests 30/30; adding a catalog entry or changing a route without generation fails the CLI check. Both mutations restored. This does not substitute for independent QA or full CI.

- Release 2026-12-22: Scout QA PASS on `c9f57cd`, owner approved. Merged to main `9178e53`, Pages success. Production smoke in Chromium 158: 4 tools and 19 services with the flag on, unchanged page with it off, 0 requests during tool calls.

## 2026-12-24 — Главная: отзывы текстом, обязательная miejscowość в форме

- Слайдер с картинками заменён шестью текстовыми отзывами. Тексты дословно перенесены с прежних изображений. Оценка 5,0 и число 15 сверены с карточкой Google 24.12.2026. Дат отзывов нет: Google без входа показывает не все.
- Поле «Miasto lub wieś» обязательно, одни пробелы не принимаются. Значение уходит в прежней строке «Miejscowość» сообщения. Worker не менялся.
- Проверки: `npm run check`, WebMCP 30/30, `npm run check:contact` ALL PASS с mock, реальных заявок 0. Без `required` новый тест падает.
- Разметка Review/AggregateRating не добавлена намеренно: отзывы о себе на своём сайте не дают звёзд в Google.
- Слово «zweryfikowane» убрано с главной и из «O firmie»: порядок проверки отзывов на сайте не описан.
- Решение владельца о публикации: «да», 24.12.2026.

## 2026-12-24/25 — Анонимные счётчики для админ-панели

- Решения владельца: заявки сайта, нажатия на телефон, счётчики без cookies, вход через Cloudflare Access.
- `js/stats.js` отправляет тип события, путь без параметров, домен источника и тип устройства. Данные клиента, cookies и хранилище браузера не используются. DNT и GPC отключают счётчик.
- `check:stats` перехватывает весь трафик и проверяет точный состав данных, а также отправку формы при недоступной статистике.
- 2026-12-25: `bruclean-stats` развёрнут. Вход в панель по паролю вместо Cloudflare Access: бесплатный план Access требует карту, решение владельца. Вход проверен владельцем, заявки видны.
- Старая страница заявок `/leads` в `bruclean-chat-proxy` отключена (не экранировала HTML). Форма, чат и секреты не менялись.
- Локальный исходник `bruclean-chat-proxy` отставал от рабочей версии; синхронизирован с ней до deploy.

## 2026-12-25 — Просмотренные блоки и путь к заявке

- Решение владельца: видеть, что именно смотрят на сайте. Счётчик остаётся анонимным: суммы за день, без пути отдельного посетителя.
- `js/stats.js`: блок страницы считается после секунды на экране, один раз на открытие. Отдельно: форма показана, начата, отправлена. Содержимое формы не читается.
- Текст политики приватности дополнен. `check:stats` проверяет быстрый пролистывающий заход, повторный показ и отсутствие данных клиента.

## 2026-12-25 — Фото через WhatsApp и компактное окно cookies

- Решение владельца: клиент должен легко прислать фото. На главной и на 17 страницах услуг и районов кнопка «Wyślij zdjęcie na WhatsApp» с готовым текстом. Фото приходит сразу владельцу, сайт его не хранит.
- Окно cookies: две равные кнопки вместо четырёх, короткий текст. «Zaakceptuj wszystkie» и «Zamknij bez zapisu» остались в «Ustawienia cookies». На телефоне виден заголовок, на ноутбуке свободны кнопки первого экрана.
- Логика согласий не менялась, аналитика и маркетинг выключены.
- Цены с VAT не менялись: нужна ставка от владельца.

## 2026-12-27 — T-036: общая шапка и независимая проверка

[Issue #132](https://github.com/autoalexai-sketch/bruclean-service/issues/132) закрыт. [#134](https://github.com/autoalexai-sketch/bruclean-service/pull/134) добавил «Zadzwoń» на `/o-firmie.html` и `/jak-pracujemy.html`. [#138](https://github.com/autoalexai-sketch/bruclean-service/pull/138) сохранил полный логотип и номер в одну строку при 1024–1199 px. [#145](https://github.com/autoalexai-sketch/bruclean-service/pull/145) удержал меню «Usługi» в пределах экрана при 1024–1279 px. #138 и #145 охватывают 23 страницы с общей шапкой. [Pages SUCCESS](https://github.com/autoalexai-sketch/bruclean-service/actions/runs/51922296601) на `21d3368f5941563e38a79f9ee53254d190a66182`.

26.12 Scout проверил 5 из 23 страниц в Chromium при 1024, 1200, 1279 и 1280 px: PASS в объёме #145. 27.12 Claude повторил GET и сверку Git blob на выборке. Safari, физические устройства, открытие меню с клавиатуры и касанием на планшете остались непроверенными. [Отчёт Scout](https://github.com/autoalexai-sketch/bruclean-service/issues/132#issuecomment-8094326119) · [Приёмка Claude](https://github.com/autoalexai-sketch/bruclean-service/issues/132#issuecomment-8115588248).
