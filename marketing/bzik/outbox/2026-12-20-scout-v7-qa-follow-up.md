# Bzik → AIDT — 20.12.2026: Scout QA v7, исправления трёх дат (черновик v8)

Задание: `marketing/bzik/inbox/2026-12-19-scout-v7-qa-follow-up.md`.
Результат: `marketing/bzik/drafts/plan-2027-01-v8-draft.json` (version `v8-draft-qa`).
Статус: ЧЕРНОВИК. Не утверждён и не разрешён к публикации — нужен обзор Александра и Scout.
ID/даты/ротация сохранены: 101 publication ID, все уникальны, состав тот же, что в v7.
Снеговые альтернативы (`snow_weather_alternative`, `snow_weather_caption`) сохранены отдельно, не тронуты.
Клиентские тексты только PL. Бюджет 0 zł. Ничего не опубликовано и не отправлено.

## Дифф по трём датам

### 06.01 — wpusty/odwodnienie, управляющие
- topic: `dach-plaski` → `wpusty-odwodnienie-zarzadcy`
- target_url и ссылка в caption/reel: `uslugi/odsniezanie-dachow.html` → `dla-biznesu/zarzadcy-nieruchomosci.html`
- Вопрос: «Czy na dachu hali zalega śnieg przy wpustach?» → «Czy wpusty na dachu Waszego budynku są drożne?»
- Хэштеги: `#odśnieżaniedachów #hale` → `#wpustydachowe #odwodnienie #zarządcy #Kraków #Małopolska`
- Caption/reel переписаны без утверждения снега/оттепели: drożne wpusty, zalegająca woda po deszczu, ryzyko przecieków.
- Медиа: story `story-odsniezanie-sople.jpg` → `story-rynny-przed-po.jpg`; post `odsniezanie-dach-plaski.jpg` → `rynny-siatka-kontrola.jpg`; reel `reel-odsniezanie-hala.mp4` → `reel-rynny-przed-po.mp4` (снеговый reel сохранён в `snow_weather_video`/`snow_weather_cover`).

### 20.01 — безопасная проверка rynien
- Совет с водой из шланга у карниза убран. Основной caption — предложенный PL-текст дословно:
  „Po deszczu obejrzyj rynny z poziomu gruntu: zacieki na elewacji, przelewanie wody lub widoczne uszkodzenia mogą wskazywać, że potrzebna jest kontrola. Nie wchodź na dach ani na drabinę, żeby samodzielnie sprawdzić odpływ.”
  + Kraków/Małopolska, 797 584 863, ссылка, вопрос, хэштеги `#rynny #kontrola #dom #Kraków`.
- target_url и ссылки: `blog/czyszczenie-rynien-jesienia.html` → `uslugi/czyszczenie-rynien.html` (услуга, а не сезонный блог).
- Медиа без изменений: `story-rynny-zapchane.jpg`, `rynny-przed-zima-checklista.jpg`, `reel-rynny-przed-po.mp4` — соответствуют проверке и услуге. Диагноз по одному симптому не обещается («mogą wskazywać»).

### 28.01 — hale/magazyny, wpusty
- topic: `przemysl` → `przemysl-wpusty-odwodnienie`
- target_url и ссылка: `uslugi/odsniezanie-dachow.html` → `dla-biznesu/obiekty-komercyjne-i-przemyslowe.html`
- Caption: убрана «nagła odwilż», теперь intensywny deszcz / zalanie towaru.
- Хэштеги: `#odśnieżanie` → `#wpustydachowe #odwodnienie` (остались `#hale #magazyny #Małopolska`).
- Медиа: как 06.01 — `story-rynny-przed-po.jpg`, `rynny-siatka-kontrola.jpg` вместо снеговых.

## Проверка URL (20.12.2026)
- https://brucleanservice.pl/dla-biznesu/zarzadcy-nieruchomosci.html — живая, «Prace dla zarządców nieruchomości», есть obsługa rynien и diagnostyka dachów.
- https://brucleanservice.pl/dla-biznesu/obiekty-komercyjne-i-przemyslowe.html — живая, hale/magazyny/produkcja, prace przy dachach i rynnach.
- https://brucleanservice.pl/uslugi/czyszczenie-rynien.html — живая, czyszczenie/udrażnianie/naprawa rynien.
- Медиа-URL `story-rynny-przed-po.jpg` и `feed/rynny-siatka-kontrola.jpg` отдаются сайтом (200; у jpg нет текста — это нормально). Оба уже использовались в плане v7.

## Блокер медиа (06.01 и 28.01)
Проверенного бесснежного фото/видео wpustu плоской крыши/hali на сайте не нашёл (поиск по сайту 20.12 — пусто).
В v8 стоят временные визуалы odwodnienia из существующего плана (rynny przed/po, siatka-kontrola) — это не wpust hali.
Кандидат из медиабиблиотеки: `kosz-dachowy` (2 фото + 1 видео, processed) — нужны подтверждение прав и загрузка на сайт (код сайта Bzik не трогает).
До принятия визуала Александром/Scout пункты 06.01 и 28.01 к публикации не готовы. Отмечено в `media_status` обеих дат в JSON.

## T-020 / тендеры
Принято к сведению, без повторной квалификации: публикаций/лидов/отправок в этом цикле нет; WFOŚiGW — NO-GO до подтверждения владельца; Stary Teatr/AMW — только квалификация SWZ (AMW Александр 19.12 отклонил: «Пропускаем»); поиск реальных запросов не подменяется списком компаний.

## Realizacje
Отдельный обезличенный инвентарь: `marketing/bzik/outbox/2026-12-20-realizacje-inventory.md`. Оригиналы не выкладывались, права — N/A до подтверждения.

## Что нужно для утверждения
1. Александр + Scout: принять/поправить v8 (особенно визуалы 06.01/28.01).
2. Подтвердить права на `kosz-dachowy` или дать реальное фото wpustu; загрузка на сайт — вне полномочий Bzik.
3. После утверждения — отдельное разрешение на публикацию по январскому плану; до этого v7/v8 не публикуются как «исправленный черновик».
