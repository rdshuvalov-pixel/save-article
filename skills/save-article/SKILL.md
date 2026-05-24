---
name: save-article
description: Сохраняет статью по URL в Markdown + загружает на WebDAV. Работает как /save-article https://example.com
category: openclaw-imports
---

# save-article — навык Hermes

**Что делает**: 
Скачивает статью, чистит мусор, сохраняет в Markdown и загружает на WebDAV.
**Работает без Python-зависимостей** — только Node.js.

**Используй так**: 
```bash
/save-article https://toster.ru/q/789012
```

**Результат**: 
→ Файл сохранится в `~/workspace/daily-notes/`
→ Явно выведет путь к файлу

**Требует настройки**: 
Убедись, что в `~/.hermes/config.yaml` есть:
```yaml
webdav_url: "https://your-webdav.com/"
webdav_user: "your-username"
webdav_password: "your-password"
```

**Где лежат файлы**: 
`~/workspace/daily-notes/` — создай, если нет: 
```bash
mkdir -p ~/workspace/daily-notes
```

**Скрипт целиком**: 
`skills/save-article/scripts/save-article.js`

**Документация**: 
`skills/save-article/references/README.md`

---

⚠️ **Не трогать. Если ломается — смотри логи в `~/.hermes/logs/agent.log`.**
Created by Игнат для Руслана. 2026.