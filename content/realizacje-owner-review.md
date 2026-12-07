# Stage 2B. Приёмка материалов владельцем

В Stage 2C владелец визуально сверил фотографии и согласовал подготовку
12 страниц. Все записи имеют draft/pending. Актуальный порядок выпуска и
полный перечень URL — в [отчёте Stage 2C](realizacje-release-review.md).

## Вопросы по пяти черновикам

| Черновик | Исходники | Что подтвердить перед публикацией |
| --- | --- | --- |
| Mycie podjazdu z kostki z dekoracyjnym kołem | `images/realizacje/ba/kostka-kolo-{przed,po}.webp` | Снимки относятся к одному заказу и подписаны в правильном порядке? Какой участок обработан? Нужно ли указывать метод из старой карточки и есть ли подтверждение дополнительных работ? |
| Czyszczenie rynien pod siatką ochronną | `images/realizacje/ba/rynny-{przed,po}.webp` | Что входило в очистку? Сетка уже стояла или её устанавливали по этому заказу? Проверялся ли сток? Совпадает ли объект с коллажем `realizacja-siatka.webp`? |
| Mycie elewacji budynku z dużymi oknami | `images/realizacje/ba/elewacja-budynek-{przed,po}.webp` | Каково назначение здания и какие поверхности мыли? Это тот же объект, что в `images/uslugi/przemyslowe/galeria-1.webp`? |
| Mycie elewacji bloku mieszkalnego | `images/realizacje/ba/elewacja-wspolnota-{przed,po}.webp` | Подтвердить тип объекта, связь со wspólnotą, границы работ и метод доступа. На главной указаны Myślenice и доступ по верёвкам без лесов. Оба утверждения требуют сверки. |
| Mycie okien na wysokości | `images/realizacje/okna-1.webp` и статья `blog/mycie-okien-na-wysokosci-krakow.html` | Фото относится к тому же заказу, который описан в статье? Можно ли использовать его для кейса или нужна другая фотография? Допустимо ли упоминать город, способ доступа или цитировать отзыв? Пары «до/после» в реестре нет. |

Для каждой карточки также подтвердить право повторного использования снимков и
проверить кадры на лица, номера, вывески и другие признаки объекта. Город,
период, метод и результат можно добавить при наличии подтверждения. Адреса,
личные данные, имена заказчиков и расценки не нужны для первой версии раздела.

## Как посмотреть черновики

Из корня репозитория после `npm ci`:

- `npm run serve:realizacje` показывает каталог и двенадцать страниц по адресу
  `http://127.0.0.1:8766/realizacje/`. Сервер слушает loopback.
- `npm run preview:realizacje` сохраняет то же статическое HTML в
  `.build/realizacje-review/realizacje/`.
- `npm run build:realizacje` создаёт отдельную поставку в
  `.build/realizacje-release/`. При текущих статусах она содержит **0 страниц**.
- `npm run check` проверяет текущий сайт, реестр, оба режима каталога,
  ссылки, фото, HTML, JSON-LD и воспроизводимость CSS Stage 1.

Реестр, HTML-шаблон и документация лежат в `content/`, который исключён из
GitHub Pages через `_config.yml`. Исходники генератора в `tooling/` тоже
исключены. Результаты сборок находятся под игнорируемым `.build/`.
В публичном корне ветки каталога нет. Просмотр помечен `noindex, nofollow`
и содержит canonical, Open Graph и JSON-LD для проверки в локальной среде.

## Архитектура и передача в публикацию

Генератор формирует `/realizacje/` и `/realizacje/<slug>.html` из
единого реестра. Категории: **Kostka brukowa i tarasy**, **Elewacje**,
**Dachy i rynny**, **Prace wysokościowe i mycie okien**. В шаблоне есть
статический каталог, категории, хлебные крошки, карточки и галерея с
польскими ALT и видимыми подписями. CTA **Zapytaj o wycenę podobnej
realizacji** ведёт на существующую форму `/#kontakt`.

Для выпуска запись должна иметь `verificationStatus: "verified"`,
`publicationStatus: "approved"` и утверждённое поле `summary`.
Черновое поле `draftText` используется только на просмотре.
В режиме выпуска рендерятся title, description, canonical, Open Graph
и граф Schema.org: **CollectionPage / ItemList** для каталога,
**Article / ImageObject** для кейса и **BreadcrumbList** для обеих страниц.
Разметка использует те же названия, описания и фотографии, что видит читатель.

Перенос утверждённых страниц из сборки в GitHub Pages, добавление ссылок
в навигацию, sitemap и llms.txt и публикация выполняются отдельно после
согласования. Новые страницы используют действующий `css/tailwind.min.css`.
