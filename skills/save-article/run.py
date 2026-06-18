"""Python wrapper for save-article.js Node script."""
import sys
import subprocess
import json
import os
from pathlib import Path

SCRIPT_PATH = Path(__file__).parent / "scripts" / "save-article.js"

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print(json.dumps({"error": "URL не указан. Используйте: /save-article https://example.com"}))
        sys.exit(1)

    url = sys.argv[1]

    if not SCRIPT_PATH.exists():
        print(json.dumps({"error": f"Скрипт не найден: {SCRIPT_PATH}"}))
        sys.exit(1)

    try:
        result = subprocess.run(
            ["node", str(SCRIPT_PATH), url],
            capture_output=True,
            text=True,
            timeout=60
        )
        
        if result.returncode != 0:
            print(json.dumps({"error": f"Ошибка выполнения: {result.stderr.strip()}"}))
            sys.exit(1)
        
        output = result.stdout.strip()
        if output:
            print(output)
        else:
            print(json.dumps({"error": "Скрипт ничего не вернул"}))

    except FileNotFoundError:
        print(json.dumps({"error": "Node.js не установлен. Установите Node.js и npm."}))
        sys.exit(1)
    except subprocess.TimeoutExpired:
        print(json.dumps({"error": "Скрипт выполнился дольше 60 секунд. Проверьте интернет или URL."}))
        sys.exit(1)
