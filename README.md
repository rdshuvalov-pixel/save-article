# Save Article

Hermes-навык: скачать статью по URL, очистить markdown через LLM, сохранить локально и выгрузить на WebDAV.

Отдельный репозиторий/каталог — **не связан** с `garmin connect`.

## Установка

```bash
cd save-article
npm install
cp .env.example .env
# Заполнить OPENROUTER_API_KEY, WEBDAV_*
```

## Использование

```bash
node scripts/save-article.js https://habr.com/ru/news/1018220/
node scripts/save-article-batch.js https://a.com/1 https://b.com/2
```

## Структура навыка

См. [Правила навыка](https://github.com/) — `skills/SKILL.md`, `config.yaml`, `scripts/`, `src/`.

## Переменные

| Переменная | Обязательно | Описание |
|------------|-------------|----------|
| `OPENROUTER_API_KEY` | да | LLM перед сохранением |
| `WEBDAV_URL` | да | WebDAV endpoint |
| `WEBDAV_USER` | да | логин |
| `WEBDAV_PASS` | да | пароль |
| `WEBDAV_PATH` | нет | подкаталог на сервере |
| `OUTPUT_DIR` | нет | локальные `.md` (дефолт `./articles`) |

**Не коммитьте `.env`.**
