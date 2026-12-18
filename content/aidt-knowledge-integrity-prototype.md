# AIDT — прототип проверки согласованности проектных записей

Дата подготовки — 18.12.2026. Прототип в рамках Agent Reliability v1.1 ожидает независимого ревью. [Протокол AIDT](https://github.com/autoalexai-sketch/my-ai-wiki/blob/main/AIDT-Agent-Reliability.md)

## Запуск

Из корня репозитория

```sh
PYTHONDONTWRITEBYTECODE=1 python3 -m unittest discover -s tooling/knowledge-integrity
python3 tooling/knowledge-integrity/audit.py < snapshot.json
```

Скрипт читает нормализованный JSON через stdin и выводит находки JSON в stdout. Код 0 означает отсутствие находок в переданном срезе, 1 — находки, 2 — неверный вход. Прототип запускается вручную, без сети, зависимостей, прав GitHub или подключений к production.

## Как подготовить срез

Корневые поля — `schema_version: 1`, `records` и `wiki_links`. Сохраняйте обезличенные записи или ссылки, допущенные к обмену. Сырые доказательства остаются в корпоративном архиве. Пример синтетического среза

```json
{
  "schema_version": 1,
  "records": [
    {
      "id": "T-example",
      "dimension": "release",
      "source": "queue",
      "status": "published",
      "version": "sha-example",
      "evidence": [
        {"kind": "merge", "version": "sha-example", "verification": "confirmed", "ref": "synthetic-pr"},
        {"kind": "deployment", "version": "sha-example", "verification": "confirmed", "outcome": "success", "ref": "synthetic-run"}
      ]
    },
    {
      "id": "T-example",
      "dimension": "acceptance",
      "source": "Roadmap",
      "status": "acceptance_pending"
    }
  ],
  "wiki_links": [
    {
      "id": "wiki-example",
      "http_status": 200,
      "resolved_url": "https://github.com/example/project/wiki/",
      "expected_url": "https://github.com/example/project/wiki/AI%E2%80%90Exchange",
      "observed_title": "Home",
      "expected_title": "AI-Exchange"
    }
  ]
}
```

Одинаковые `id` и `dimension` сравниваются как один факт из разных источников. Используйте разные измерения для сбора, выпуска и приёмки. Не приводите разные значения к одному статусу ради совпадения. Исторический снимок обозначайте `historical: true`, чтобы его дата не конфликтовала с текущим состоянием. Для `blocked` заполните `reason`.

- **F01** проверяет наличие подтверждённого доказательства. `published` требует слияния и успешного деплоя с той же версией. `verified` требует независимой приёмки. `completed` требует работы, проверок, обновления Wiki и Roadmap и записанного следующего шага.
- **F03** отмечает разные текущие статусы одного факта или другой SHA в подтверждении деплоя.
- **F06** проверяет итоговый адрес и заголовок Wiki вместе с HTTP-статусом. Редирект на Home с HTTP 200 и непройденная проверка обе попадают в отчёт, с разными причинами.
- **F07** отмечает запись `blocked` без причины.

Скрипт доверяет значениям, внесённым проверяющим в срез. Он сам не извлекает GitHub, не подтверждает истинность источника и не проверяет покрытие или свежесть всего проекта. Не используйте успешный результат пустого или неполного среза для приёмки. Протоколы авторизации, поиск дублей по задачам и проверка работы AutoFA в этот прототип не входят.

## Передача на ревью

ChatGPT проверяет трактовку статусов, ограничения и соответствие AIDT Reliability v1.1. Scout независимо проверяет выборочные первичные ссылки, редиректы и синтетические сценарии на конкретном HEAD. При расхождении укажите источник, наблюдение и ожидаемое состояние в AI-Exchange. Переход к автоматическому сбору данных требует отдельного решения после ревью.
