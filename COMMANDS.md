# Полезные команды

## Backend
- Активировать виртуальное окружение
  ```powershell
  cd D:\Dev\Resume\backend
  .\.venv\Scripts\Activate.ps1
  ```
- Запустить API
  ```powershell
  uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
  ```
- Генерация шаблона docx
  ```powershell
  python scripts\generate_resume_template.py
  ```
- Проверка healthcheck
  ```powershell
  curl http://127.0.0.1:8000/api/health
  ```
- Получить debug-логи
  ```powershell
  curl http://127.0.0.1:8000/api/debug
  ```
- Очистить debug-логи
  ```powershell
  curl -X POST http://127.0.0.1:8000/api/debug/clear
  ```
- Добавить тестовую запись в логи
  ```powershell
  curl -X POST http://127.0.0.1:8000/api/debug/log -H "Content-Type: application/json" -d "{\"source\":\"manual\",\"action\":\"note\"}"
  ```
- Установить дополнительный пакет Python
  ```powershell
  pip install pydantic-settings
  ```

## Frontend (backend/frontend)
- Установка зависимостей
  ```powershell
  npm install
  ```
- Dev-сервер
  ```powershell
  npm run dev
  ```
- Продакшн-сборка
  ```powershell
  npm run build
  ```
- Локальный предпросмотр
  ```powershell
  npm run preview
  ```

## Обслуживание
- Список шаблонов
  ```powershell
  dir backend\storage\templates
  ```
- Очистка логов из UI: нажать «Очистить логи» → «Логи»
- Проверить статус docx2pdf (если PDF не генерируется) — убедиться, что Word установлен.

