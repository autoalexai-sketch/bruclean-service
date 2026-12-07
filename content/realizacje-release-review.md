# Stage 2C. Приёмка, выпуск и откат

**GO к финальной приёмке владельцем.** Подготовлены 12 анонимных кейсов.
Слияние и публикация требуют отдельного решения владельца.

## Подтверждение владельца и пределы проверки

Владелец BruClean Service официально подтвердил, что лично сделал
фотографии, является их автором, разрешает использовать их на сайте
BruClean Service, проверил визуальное соответствие кадров и согласовал
каталог из 12 кейсов.

Для каждого кейса зафиксированы verified / approved и область
anonymous. Эти статусы относятся к обезличенному содержанию сайта.
Привязка фотографий к именованным заказам или статьям не заявлена.
Для окон используется только подпись **W trakcie prac**. Контекстная
ссылка из статьи с именованным примером исключена.

Проверены 23 файла реестра, включая увеличенные фрагменты с работниками,
табличками и окнами. Различимых лиц, автомобильных номеров, точных
адресов или других читаемых персональных данных не выявлено. В проверенных
файлах нет EXIF или обнаруживаемых полей XMP/IPTC. Это визуальная проверка
текущих кадров. Разрешение автора не распространяется автоматически на
персональные данные третьих лиц. Снимки не привязаны к точным адресам;
формы объектов, окна и фирменные водяные знаки могут быть узнаваемыми.

## Будущие URL

Пути подготовлены в ветке PR. На продакшене каталог ещё не опубликован.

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

npm run serve:realizacje показывает каталог и 12 кейсов по адресу
http://127.0.0.1:8766/realizacje/. Предпросмотр помечен noindex, nofollow.
Польский текст всех страниц также хранится в realizacje/ в ветке PR.

npm run build:realizacje генерирует проверенные страницы и SEO-файлы
в .build/realizacje-release/. Итоговые HTML и обновления sitemap и
llms.txt включены в Draft PR #61. В sitemap ровно 50 контентных URL.
Польский блок для агента хранится в business-agent-v1.1.md; обновление
агента не выполнялось.

## Откат

До публикации оставить PR в Draft или закрыть его. Если выпуск позже
попадёт в main, создать ветку от актуального main и открыть PR с отменой
Stage 2. Для squash-коммита использовать git revert <sha>, для
merge-коммита — git revert -m 1 <sha>. При rebase отменить коммиты Stage 2
в обратном порядке. Проверить GitHub Pages, навигацию и возврат sitemap
к 37 URL. Stage 1 при таком откате сохраняется.

## Изменённые области

Реестр и документы владельца в content/, генератор каталога и интеграция
в tooling/, нейтральные подписи галереи в index.html, README и DEVLOG.

## Проверки

- npm ci и npm run check для 50 итоговых URL, ссылок, изображений, ALT,
  canonical, sitemap, llms.txt и JSON-LD.
- Сборка Jekyll проверяется локально в образе GitHub Pages.
- Запросы к форме и чату подменяются локальными ответами.
- CSS, изображения, аналитика и настройки Workers остались прежними.
