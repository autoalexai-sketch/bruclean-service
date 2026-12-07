# Stage 3B. Приёмка, поиск и откат

База — опубликованный коммит 6a130d6bac551382e3924da67a468416f6c78033.
Владелец отдельно подтвердил диагностику и локализацию негерметичности
кровель и работы по устранению протечек. Страницы описывают согласованный
объём профильных работ. Диагностика предшествует определению объёма ремонта
и технологии. Срок ответа, дежурство, цена и результат без оценки не обещаются.

## Новые URL

- /dla-biznesu/
- /dla-biznesu/wspolnoty-mieszkaniowe.html
- /dla-biznesu/zarzadcy-nieruchomosci.html
- /dla-biznesu/obiekty-komercyjne-i-przemyslowe.html

## Propozycje fraz handlowych

Hipotezy do weryfikacji w Google Search Console. Bez deklarowania wolumenu.

| Strona | Przykładowe zapytania |
| --- | --- |
| Dla biznesu | specjalistyczne prace konserwacyjne dla firm, diagnostyka nieszczelności dachów, lokalizacja przecieku dachu Kraków |
| Wspólnoty | diagnostyka przecieków dachu wspólnoty mieszkaniowej, usuwanie nieszczelności dachu budynku wielorodzinnego |
| Zarządcy | lokalizacja nieszczelności dachów dla zarządców nieruchomości, diagnostyka przecieków kilku budynków |
| Obiekty komercyjne i przemysłowe | lokalizacja przecieku dachu hali, usuwanie nieszczelności dachów magazynów, diagnostyka dachu obiektu komercyjnego |

## Изменённые области

Четыре страницы в dla-biznesu/, ссылки в главной, навигации и футерах,
релевантных услугах и статьях. Шаблон и генератор Realizacje обновлены
вместе с итоговыми страницами для согласованной навигации и контекстных
ссылок. Добавлены sitemap и llms для 54 URL, документация и черновик
Business Agent v1.2. Рабочие CSS, код интеграций и форма сохранены.

## Ограничения

Кейсы иллюстрируют показанные работы. Снимки не заявлены как примеры
устранения протечки или доказательство принадлежности заказчику.
Периодические работы, документирование, доступ и условия обсуждаются
индивидуально. Настройки Business Agent, API и Workers сохранены.
Будущие URL использовать в агенте после отдельного выпуска и проверки.

## Откат

До публикации закрыть PR или оставить его черновиком. После согласованного
выпуска создать ветку от main, выполнить git revert коммита выпуска и
открыть отдельный PR. После его принятия проверить GitHub Pages, возврат
sitemap к 50 URL, исчезновение B2B-ссылок и работу каталога Stage 2.

## Проверки

- npm ci и npm run check прошли. Проверены 54 контентных URL, canonical,
  sitemap, внутренние ссылки, изображения и ALT, JSON-LD и сборка CSS.
- Chromium на 320, 390, 768, 1024 и 1440 px. Все четыре страницы и
  выбранные действующие шаблоны проверены без JavaScript, в том числе
  ширина макета, фото, Canonical, Open Graph, видимый FAQ и клавиатура.
- Мобильное и настольное меню, cookie-баннер, CTA, форма и AI-чат
  проверены с включённым JavaScript. Запросы к Workers подменены
  локально. Реальные заявки не отправлялись.
- Блоки script, noscript и form существующих страниц сопоставлены с
  базой и совпадают. Действующие CSS, изображения и workflow сохранены.

## Расширение Stage 3B+

В том же Draft PR подготовлены три дополнительные страницы:
- /uslugi/lokalizacja-nieszczelnosci-dachow.html
- /uslugi/naprawa-uszczelnianie-dachow.html
- /uslugi/naprawa-elewacji.html

Итог Stage 3B+ — 57 URL: 14 страниц услуг, 4 страницы B2B, 12 кейсов
и каталог, 16 статей и индекс блога, 6 локализаций и 3 общие страницы.
Число 54 в предыдущем протоколе относится к Stage 3B до расширения.

Назначение страниц различается: установить источник, согласовать и
выполнить локальный ремонт кровли, выполнить мелкие работы с отделкой
фасада. Конструкционные работы, замена всей кровли, специальные
диагностические методы, фиксированная цена и срочный выезд не заявлены.
Для новых страниц использован нейтральный OG-логотип. Кейсы ремонта
и фотографии в подтверждение таких работ не добавлялись.

[Полные польские тексты трёх новых страниц](stage-3b-plus-polskie-teksty.md)
и [Business Agent v1.2](business-agent-v1.2.md) подготовлены для приёмки.
Откат после отдельного выпуска — отменить squash-коммит Stage 3B+ через
git revert и открыть PR. После отката проверить 50 исходных URL и
сохранность Stage 2.

### Проверки Stage 3B+

npm ci и npm run check выполнены для 57 страниц. На всех семи страницах
в Chromium проверены 320, 390, 768 и 1440 px, видимость и фокус FAQ
с отключённым JavaScript, Canonical, Open Graph, ALT и переходы. Для
всех изменённых действующих страниц блоки script, noscript и form
совпадают с предыдущим коммитом. Рабочие CSS и изображения совпадают
с опубликованной базой.

GitHub Pages проверяется в CI для pull_request. Workflow собирает артефакт
Jekyll и проверяет его HTML, canonical, sitemap и оба рабочих CSS.
Развёртывание сайта и отправка артефакта на публикацию в этом workflow
отсутствуют.
