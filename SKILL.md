---
name: save-article
description: "Скачивает статью по URL, конвертирует в markdown, очищает через LLM, сохраняет локально и выгружает на WebDAV с изображениями. Используй при сохранении статей, Habr, WebDAV, save-article."
version: 1.0.0
author: "luqy"
license: MIT
required_env:
  - WEBDAV_URL
  - WEBDAV_USER
  - WEBDAV_PASS
tags: [articles, markdown, webdav, habr, llm, hermes]
homepage: ""
---

# Save Article (Hermes)

Пайплайн: **fetch HTML → Readability → скачать изображения → LLM-очистка → локальный .md → WebDAV**.

Корень навыка: любой путь после клонирования. На VPS часто `/opt/save-article` или `~/.openclaw/workspace`.

## Когда использовать

- сохранить статью по URL в читаемый markdown
- выгрузить статью на WebDAV с картинками
- batch нескольких URL с паузой между запросами

## Пайплайн (строго по порядку)

```
URL
  → axios (HTML)
  → @mozilla/readability + turndown (черновой markdown)
  → скачать изображения → _assets/
  → LLM (убрать мусор, сохранить ссылки и картинки)
  → save OUTPUT_DIR/{YYYY-MM}/{slug}.md
  → WebDAV Articles/{YYYY-MM}/{slug}.md + _assets/
```

**LLM обязателен** — без ключа выбранного провайдера скрипт завершится с ошибкой.

## LLM-провайдеры

| `LLM_PROVIDER` | Env-ключ |
|----------------|----------|
| `openrouter` (дефолт) | `OPENROUTER_API_KEY` |
| `anthropic` | `ANTHROPIC_API_KEY` |
| `openai` | `OPENAI_API_KEY` (+ `LLM_BASE_URL` для Ollama/LM Studio) |

Промпт: `prompts/clean_article.txt`. Коннекторы: `src/llm/`.

## Переменные окружения

См. `.env.example`. Несекретные дефолты — в `config.yaml`.

| Переменная | Назначение |
|------------|------------|
| `LLM_PROVIDER` | Провайдер LLM |
| `LLM_MODEL` | Модель |
| `LLM_BASE_URL` | Кастомный API endpoint |
| `OUTPUT_DIR` | Локальный каталог для `.md` |
| `WEBDAV_URL` | Базовый URL WebDAV |
| `WEBDAV_USER` / `WEBDAV_PASS` | Учётные данные |
| `WEBDAV_ARTICLES_ROOT` | Базовый каталог статей (дефолт `Articles`) |
| `IMAGE_MAX_SIZE_MB` | Лимит размера картинки |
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

## Формат .md

```markdown
# {title}

> Источник: {url}
> Сохранено: {YYYY-MM-DD HH:mm}

---

{cleaned_text}
```

Изображения: `![alt](_assets/{slug}_img_001.jpg)`

## Ограничения

- Нет headless-браузера — только статический HTML
- Rate limit: `FETCH_DELAY_MS` в batch

## Структура

```text
save-article/
├── SKILL.md
├── scripts/save-article.js
├── scripts/save-article-batch.js
├── src/
│   ├── llm/           # openrouter, anthropic, openai-compatible
│   ├── parse.js       # Readability extractor
│   ├── image-downloader.js
│   ├── llm-clean.js
│   ├── md-builder.js
│   ├── storage.js
│   └── pipeline.js
├── prompts/clean_article.txt
├── config.yaml
└── .env.example
```
