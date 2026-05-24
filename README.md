# Save Article

Hermes-навык: скачать статью по URL, очистить markdown через LLM, сохранить локально и выгрузить на WebDAV с изображениями.

## Установка

```bash
cd save-article
npm install
cp .env.example .env
# Заполнить ключ LLM-провайдера и WEBDAV_*
```

## Использование

```bash
node scripts/save-article.js https://habr.com/ru/news/1018220/
node scripts/save-article-batch.js https://a.com/1 https://b.com/2
```

## Пайплайн

```
URL → fetch HTML → Readability → скачать изображения
    → LLM-очистка (универсальный провайдер) → .md → WebDAV
```

## LLM-провайдеры

| `LLM_PROVIDER` | Ключ | Пример модели |
|------------------|------|---------------|
| `openrouter` (дефолт) | `OPENROUTER_API_KEY` | `qwen/qwen3.6-35b-a3b` |
| `anthropic` | `ANTHROPIC_API_KEY` | `claude-sonnet-4-20250514` |
| `openai` | `OPENAI_API_KEY` | `gpt-4o-mini` |

Для Ollama / LM Studio / vLLM:

```bash
LLM_PROVIDER=openai
LLM_BASE_URL=http://localhost:11434/v1
OPENAI_API_KEY=ollama
LLM_MODEL=llama3
```

## Структура WebDAV

```
Articles/{YYYY-MM}/
├── {slug}.md
└── _assets/
    ├── {slug}_img_001.jpg
    └── ...
```

## Переменные

| Переменная | Обязательно | Описание |
|------------|-------------|----------|
| `LLM_PROVIDER` | нет | `openrouter` \| `anthropic` \| `openai` |
| `OPENROUTER_API_KEY` / `ANTHROPIC_API_KEY` / `OPENAI_API_KEY` | да* | Ключ выбранного провайдера |
| `LLM_MODEL` | нет | Модель |
| `LLM_BASE_URL` | нет | Кастомный endpoint (self-hosted) |
| `WEBDAV_URL` | да | WebDAV endpoint |
| `WEBDAV_USER` | да | логин |
| `WEBDAV_PASS` | да | пароль |
| `WEBDAV_ARTICLES_ROOT` | нет | Базовый каталог (дефолт `Articles`) |
| `OUTPUT_DIR` | нет | Локальные `.md` (дефолт `./articles`) |
| `IMAGE_MAX_SIZE_MB` | нет | Лимит размера картинки (дефолт 10) |

**Не коммитьте `.env`.**
