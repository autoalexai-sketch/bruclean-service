# Stage 2C. Приёмка, выпуск и откат

**NO-GO для публикации всех 12.** Владелец визуально подтвердил
соответствие фотографий и согласовал расширение каталога. Все кейсы
доступны в предпросмотре со статусами pending/draft. Визуальная
сверка не заменяет подтверждение прав на фотографии, их привязки
к конкретным заказам и утверждение текста.

## Вопросы владельцу

- Для каждого ID подтвердить право повторного использования фотографий и
  принадлежность изображений одному заказу. Утвердить текст и состав кадров.
- elewacja-budynek и kostka-granit-firma: подтвердить тип объекта,
  если требуется выделить коммерческий заказ.
- elewacja-wspolnota и elewacja-wielorodzinny: подтвердить, что это
  отдельные заказы. Для первой записи уточнить связь со wspólnotą, если это
  будет указано в опубликованном тексте.
- okna-na-wysokosci: подтвердить принадлежность кадра заказу из статьи
  либо разрешить нейтральное использование с подписью **W trakcie prac**.
  Город, заказчик, отзыв и метод доступа в карточку не перенесены.
- rynny: монтаж сетки и проверку стока упоминать при наличии
  подтверждения. Остальные вопросы по фото и повторам — в
  [отчёте о качестве данных](realizacje-data-quality.md).

## Будущие URL

Пути ниже плановые. Сейчас они доступны в локальном предпросмотре.

- /realizacje/
- /realizacje/mycie-podjazdu-z-dekoracyjnym-kolem.html — Mycie podjazdu z kostki z dekoracyjnym kołem
- /realizacje/mycie-podjazdu-przy-domu.html — Mycie podjazdu z kostki przy domu
- /realizacje/czyszczenie-tarasu-z-plyt.html — Czyszczenie tarasu z płyt
- /realizacje/mycie-elewacji-domu.html — Mycie elewacji domu
- /realizacje/mycie-elewacji-budynku-z-duzymi-oknami.html — Mycie elewacji budynku z dużymi oknami
- /realizacje/czyszczenie-rynien-pod-siatka.html — Czyszczenie rynien pod siatką ochronną
- /realizacje/mycie-sciezki-z-kostki-przy-budynku.html — Mycie ścieżki z kostki przy budynku
- /realizacje/mycie-sciezki-i-podestu.html — Mycie ścieżki i podestu przy domu
- /realizacje/mycie-chodnika-wzdluz-ogrodzenia.html — Mycie chodnika wzdłuż ogrodzenia
- /realizacje/mycie-elewacji-budynku-wielorodzinnego.html — Mycie elewacji budynku wielorodzinnego
- /realizacje/mycie-elewacji-bloku-mieszkalnego.html — Mycie elewacji bloku mieszkalnego
- /realizacje/mycie-okien-na-wysokosci.html — Mycie okien na wysokości

## Выпуск

npm run serve:realizacje показывает каталог, 12 кейсов и интеграцию
с сайтом по адресу http://127.0.0.1:8766/realizacje/. Предпросмотр
помечен noindex, nofollow. Он содержит метаданные для проверки и не
генерирует sitemap или llms.txt с черновиками.

Для каждого утверждённого кейса нужны verificationStatus: verified,
publicationStatus: approved, утверждённый summary и отдельные
подтверждения соответствия фото, их привязки и прав на использование.
npm run build:realizacje собирает пакет в .build/realizacje-release/.
Этот пакет содержит страницы, интеграцию HTML, sitemap и llms.txt только
для утверждённого набора. При полном наборе sitemap содержит 50 URL.
Перенос пакета в публикуемый корень делается отдельным коммитом после
разрешения владельца.

## Откат

До слияния закрыть PR, если от этапа отказываются. При последующем выпуске
создать ветку от актуального main, отменить отдельный коммит публикации
через git revert <sha> и открыть PR с откатом. Для отмены также подготовки
отменить соответствующий коммит или squash-коммит подготовки отдельным revert.
После принятия отката проверить деплой, sitemap, llms.txt и отсутствие ссылок
на снятые страницы. Не откатывать Stage 1.

## Изменённые области

Реестр и документы владельца в content/, генератор каталога и интеграция
в tooling/, нейтральные подписи галереи в index.html, README и DEVLOG.

## Проверки

- npm ci и npm run check. Проверки HTML, внутренних ссылок, изображений,
  ALT, JSON-LD, canonical и sitemap пройдены.
- Chromium на ширинах 320, 390, 768 и 1440 px. Проверены каталог и
  12 страниц без JavaScript, в том числе клавиатурный фокус, подписи
  фотографий, canonical и переходы.
- С включённым JavaScript проверены мобильное меню, все 11 позиций слайдера,
  cookie-баннер, контекстные ссылки, CTA, форма и AI-чат. Запросы к Workers
  подменялись локально. Реальные заявки не отправлялись.
- Локальная сборка Jekyll в образе GitHub Pages исключает каталог,
  реестр и инструменты. Пробный пакет с 12 утверждёнными в памяти
  записями проверен как сайт из 50 страниц. С текущим реестром пакет пуст.
- Действующие CSS, изображения, sitemap.xml, llms.txt и workflow
  сохранены. Изменения главной ограничены подписями и данными галереи.
