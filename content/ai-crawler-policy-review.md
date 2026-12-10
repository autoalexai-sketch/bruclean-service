# Stage 4E.1 — AI crawler policy review

Проверка 10 декабря 2026 года. Production baseline `441fe262778b2907e5bb657b1350d665b987241b`.

## Действующая политика

`/robots.txt` возвращает HTTP 200 и содержит одну общую группу `User-agent: *` с `Allow: /` и ссылкой на `sitemap.xml`. Отдельных правил для AI-краулеров нет. Разрешение в robots.txt не гарантирует обход, индексацию или показ ссылки. Правила добровольны и не заменяют контроль доступа к непубличным данным. Действие политики ниже оценено по документации провайдеров, без имитации их роботов. [robots.txt](https://brucleanservice.pl/robots.txt) · [Google robots.txt specification](https://developers.google.com/crawling/docs/robots-txt/robots-txt-spec)

| Идентификатор | Назначение | Что означает политика сайта |
| --- | --- | --- |
| `Googlebot` | Обход для Google Search. Настройки индексирования и показа сниппетов Google Search распространяются и на функции ИИ в поиске. | Общая группа разрешает обход. [Google Search AI features](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide) |
| `bingbot` | Поисковый обход Bing. | Общая группа разрешает обход. Отдельная политика обучения или ответа Copilot этим аудитом не установлена. [Bing crawlers](https://www.bing.com/webmasters/help/which-crawlers-does-bing-use-8c184ec0) |
| `OAI-SearchBot` | Автоматическое обнаружение материалов для ChatGPT Search. | Общая группа разрешает обход. [OpenAI crawlers](https://developers.openai.com/api/docs/bots) |
| `GPTBot` | Автоматический сбор материалов, которые могут использоваться для улучшения моделей OpenAI. | Отдельного запрета нет. Настройка независима от OAI-SearchBot. [OpenAI crawlers](https://developers.openai.com/api/docs/bots) |
| `ChatGPT-User` | Запросы по действию пользователя. | Отдельного ограничения нет. OpenAI предупреждает, что для пользовательских запросов правила robots.txt могут не применяться. [OpenAI crawlers](https://developers.openai.com/api/docs/bots) |
| `Claude-SearchBot` | Улучшение качества поисковых результатов Claude. | Общая группа разрешает обход. [Anthropic crawlers](https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler) |
| `ClaudeBot` | Автоматический сбор материалов для улучшения моделей Anthropic. | Отдельного запрета нет. [Anthropic crawlers](https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler) |
| `Claude-User` | Получение страницы по запросу пользователя Claude. | Отдельного ограничения нет. Anthropic указывает, что её боты соблюдают стандартные директивы robots.txt. [Anthropic crawlers](https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler) |
| `PerplexityBot` | Показ источников в поиске Perplexity. Провайдер исключает его использование для обучения базовых моделей. | Общая группа разрешает обход. [Perplexity crawlers](https://docs.perplexity.ai/docs/resources/perplexity-crawlers) |
| `Perplexity-User` | Получение страницы по запросу пользователя Perplexity. | Отдельного ограничения нет. По документации провайдера этот загрузчик обычно игнорирует robots.txt. [Perplexity crawlers](https://docs.perplexity.ai/docs/resources/perplexity-crawlers) |
| `Google-Extended` | Токен управления использованием материалов для Gemini. Охватывает обучение будущих моделей и часть функций grounding. У токена нет отдельного HTTP User-Agent. | Отдельного запрета нет. Настройка сама по себе не изменяет участие в Google Search. [Google-Extended](https://developers.google.com/crawling/docs/google-extended) |

## Решения для Stage 4E.2

1. Утвердить цели отдельно для поисковой видимости, обучения и получения страниц по запросу пользователя. Уточнить, допустимы ли ограничения Google-Extended с учётом того, что они затрагивают и некоторые функции ответов с источниками.
2. Если требуется изменение robots.txt, согласовать перечень токенов. У Google и других совместимых реализаций применяется наиболее специфичная группа, общая группа автоматически к ней не добавляется. Проверить главную, услуги, статьи, sitemap и favicon в итоговой матрице.
3. Оставить политику без изменений до отдельного решения владельца. Отчёт не подтверждает фактические визиты роботов, использование материалов в обучении или появление сайта в ответах ассистентов.
