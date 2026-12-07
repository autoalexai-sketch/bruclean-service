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
