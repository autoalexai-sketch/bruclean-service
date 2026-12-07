# Stage 2B. Качество геоданных и повторное использование фото

База аудита — `50ba66ebae1b89dc13c70c34fc0aca8829b9d296`. Связи ниже
выявлены по HTML, описаниям Stage 2A и визуальному сопоставлению кадров.
Похожий кадр служит поводом для сверки с владельцем.

## География в существующем контенте

| Источник | Наблюдение | Действие после отдельного согласования |
| --- | --- | --- |
| `index.html`, карточки `kostka-granit-firma`, `kostka-sciezka-dom`, `chodnik-ogrodzenie`, `elewacja-wielorodzinny`, `elewacja-wspolnota` | Указаны Skawina, Wieliczka, Kraków, Kraków и Myślenice. DEVLOG описывает выбор этих мест из зоны обслуживания. | Сверить города по заказам. Для фасада многоквартирного дома отдельно подтвердить октябрь 2026 года. |
| Остальные шесть карточек слайдера | Указано Małopolska. | Подтвердить регион по каждому объекту перед использованием в кейсе. |
| Страницы крыш в `uslugi/` и `lokalizacje/` | `images/uslugi/dachy/{hero,galeria-1,galeria-2}.webp` используются с упоминаниями Kraków, Skawina и Wieliczka в ALT. | Сверить исходное место съёмки. Для общих иллюстраций использовать нейтральное описание изображения. |
| Страницы фасадов и брусчатки в `uslugi/` и `lokalizacje/` | `images/uslugi/elewacje/{hero,galeria-1}.webp` и `images/uslugi/kostka/{hero,galeria-1}.webp` повторяются с разными городами в ALT. | Различить географию предложения услуги и место съёмки. |
| Статья и услуга мойки окон | В статье указан заказ в Кракове; в ALT услуги Краков привязан к `okna-1.webp`. | Подтвердить, что фото относится к описанному объекту. |

## Совпадения и кандидаты на дедупликацию

Пути в первой колонке относятся к `images/realizacje/`, если не указан
другой каталог. Сравнение включает визуальные повторы и коллажи.

| Основной материал | Повтор или связанный кандидат |
| --- | --- |
| `ba/kostka-kolo-{przed,po}.webp` | `kostka-2.webp` и `images/social/feed/kostka-kolo-{przed,po}.jpg` |
| `ba/kostka-podjazd-{przed,po}.webp` | `images/uslugi/kostka/galeria-1.webp` и серия `images/social/feed/kostka-podjazd-*.jpg` |
| `ba/taras-plyty-{przed,po}.webp` | `kostka-5.webp` и `images/social/feed/taras-plyty-{przed,po}.jpg` |
| `ba/elewacja-dom-{przed,po}.webp` | `elewacja-1.webp` и серия `images/social/feed/elewacja-dom-*.jpg` |
| `ba/elewacja-budynek-{przed,po}.webp` | `images/uslugi/przemyslowe/galeria-1.webp` и серия `images/social/feed/elewacja-budynek-*.jpg`. Уточнить расхождение «здание сферы услуг / промышленный объект». |
| `ba/rynny-{przed,po}.webp` | `images/uslugi/rynny/realizacja-siatka.webp` и связанные серии соцархива. |
| `dach-1.webp` | `images/uslugi/dachy/galeria-1.webp` |
| `okna-1.webp` | `images/uslugi/wysokosciowe/galeria-2.webp` |
| Галереи услуг и соцархив | PNG/WebP и монтажные кропы часто представляют одну съёмку. Даты в JSON-планах соцсетей обозначают план публикации. |

Массовые исправления страниц в Stage 2B не внесены. В черновиках и их ALT
географические утверждения отсутствуют. Исходные файлы и варианты форматов
сохранены.
