---
name: save-article
description: "Скачивает статью по URL, конвертирует в markdown, очищает через LLM, сохраняет локально и выгружает на WebDAV. Используй при сохранении статей, Habr, WebDAV, save-article."
version: 1.0.0
author: "luqy"
license: MIT
required_env:
  - OPENROUTER_API_KEY
  - WEBDAV_URL
  - WEBDAV_USER
  - WEBDAV_PASS
tags: [articles, markdown, webdav, habr, openrouter, hermes]
homepage: ""
---

# Save Article (Hermes)

Пайплайн: **fetch HTML → markdown (jsdom + turndown) → LLM-очистка → локальный .md → WebDAV**.

Корень навыка: любой путь после клонирования. На VPS часто `/opt/save-article` или `~/.openclaw/workspace` (если навык лежит там).

## Когда использовать

- сохранить статью по URL в читаемый markdown
- выгрузить статью на WebDAV
- batch нескольких URL с паузой между запросами
- отладка парсинга Habr и других сайтов

## Пайплайн (строго по порядку)

```
URL
  → axios (HTML)
  → jsdom + turndown (черновой markdown)
  → OpenRouter LLM (убрать мусор, ссылки, картинки; читаемый текст)
  → save OUTPUT_DIR/*.md
  → WebDAV upload
```

**LLM обязателен** — без `OPENROUTER_API_KEY` скрипт завершится с ошибкой (сырой markdown не сохраняется).

## Переменные окружения

См. `.env.example`. Несекретные дефолты — в `config.yaml`.

| Переменная | Назначение |
|------------|------------|
| `OUTPUT_DIR` | Локальный каталог для `.md` |
| `WEBDAV_URL` | Базовый URL WebDAV |
| `WEBDAV_USER` / `WEBDAV_PASS` | Учётные данные |
| `WEBDAV_PATH` | Подкаталог на сервере (опционально) |
| `OPENROUTER_API_KEY` | LLM-очистка |
| `LLM_MODEL` | Модель OpenRouter |
| `FETCH_DELAY_MS` | Пауза между URL в batch |

## Команды

```bash
export HERMES_SAVE_ARTICLE_ROOT="$(git rev-parse --show-toplevel 2>/dev/null || pwd)"
cd "$HERMES_SAVE_ARTICLE_ROOT"
npm install
cp .env.example .env   # заполнить секреты
```

| Действие | Команда |
|----------|---------|
| Одна статья | `node scripts/save-article.js https://example.com/post` |
| URL по умолчанию (Habr из config) | `node scripts/save-article.js` |
| Несколько URL | `node scripts/save-article-batch.js URL1 URL2` |
| Тесты | `npm test` |

## Парсинг заголовка

1. `.article-content__title` (Habr)
2. иначе `document.title`
3. очистка: убрать `/ Хабр`, `| …`, спецсимволы, лимит 70 символов

Имя файла: `YYYY-MM-DD-<slug>.md`.

## LLM-очистка

Промпт в `src/llm-clean.js`: удаление навигации/рекламы, ссылок, изображений; сохранение смысла и структуры.

## Ограничения

- Нет headless-браузера — только статический HTML (SPA без контента в HTML может не сработать)
- Rate limit: только `FETCH_DELAY_MS` в batch; для одного URL — без задержки

## Структура

```text
save-article/
├── skills/SKILL.md
├── scripts/save-article.js
├── scripts/save-article-batch.js
├── src/          # config, fetch, parse, llm-clean, storage, pipeline
├── config.yaml
└── .env.example
```
