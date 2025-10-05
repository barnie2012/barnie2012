# Руководство пользователя

## Назначение

Веб-приложение формирует резюме из шаблона `.docx` с плейсхолдерами и JSON-данных. Результат:
- HTML-превью внутри браузера,
- выгрузка `.docx`,
- выгрузка `.pdf` (если docx2pdf поддерживается системой).

Проект состоит из:
- `backend/` — FastAPI + Python 3.11;
- `backend/frontend/` — Vite + React (сборка сервится бэкендом);
- `storage/templates/` — хранилище шаблонов (включая сгенерированный `resume_template_times.docx`).

## Запуск

### Бэкенд
```powershell
cd D:\Dev\Resume\backend
.\.venv\Scripts\Activate.ps1
# При первом запуске: pip install -r requirements.txt
python scripts\generate_resume_template.py  # при необходимости обновить шаблон
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

### Фронтенд (для разработки)
```
cd backend/frontend
npm install
npm run dev
```

Сборка для продакшена:
```
npm run build
```
(После сборки `backend` автоматически отдаёт статику из `backend/frontend/dist`.)

## Использование интерфейса

1. **Загрузка шаблона** — блок сверху, кнопка `Выбрать файл` (поддерживается drag’n’drop файла `.docx`).
2. **Редактор JSON** — вкладка `JSON` (можно вставить текст вручную или загрузить `.json`).
3. **Сформировать** — кнопка `Сформировать` вызывает `/api/preview`, переключает на вкладку `Превью`.
4. **Скачать** — кнопки `Скачать .docx` и `Скачать .pdf`.
5. **Логи** — открывает правый drawer, где отображаются действия (upload/preview/export). Кнопка `Очистить логи` — удаляет записи.

## Формат JSON

См. подробный шаблон в `JSON_PROMPT_TEMPLATE.md`. Основные поля:
- `FullName`, `TitleLine`, `Location`, `Phone`, `Email`, `LinkedIn`, `Summary`, `Skills`, `Experience`, `Education`, `Certifications`, `Coursework`, `Languages`, `Interests`.
- `GitHub` опционален (если пусто — строка в шаблоне не выводится).

Пример JSON:
```json
{
  "FullName": "Имя Фамилия",
  "TitleLine": "QA Engineer | Manual/API Testing",
  "Location": "Oslo, Norway",
  "Phone": "+47 ...",
  "Email": "mail@example.com",
  "LinkedIn": "https://linkedin.com/in/...",
  "GitHub": "https://github.com/...",
  "Summary": ["строка 1", "строка 2"],
  "Skills": [
    { "Label": "Testing", "Items": "Functional, Regression" }
  ],
  "Experience": [
    {
      "Title": "QA Engineer",
      "Company": "Company",
      "Location": "Remote",
      "Dates": "2023 – Present",
      "Highlights": ["достижение 1", "достижение 2"]
    }
  ],
  ...
}
```

## Регулярные задачи

### Генерация шаблона Times New Roman
```powershell
cd backend
python scripts\generate_resume_template.py
```
Создаёт/перезаписывает `storage/templates/resume_template_times.docx` по шаблону, близкому к `resume last.docx` (Times New Roman, чёрный цвет, выравнивание, маркеры).

### Проверка логов
- UI: кнопка `Логи` → открыть боковую панель.
- API: `GET /api/debug` (показывает JSON с событиями).
- Очистка: `POST /api/debug/clear`.

### Проверка сервиса
```
GET http://127.0.0.1:8000/api/health
```

## Команды (cheatsheet)

```powershell
# Активировать виртуальное окружение
cd D:\Dev\Resume\backend
.\.venv\Scripts\Activate.ps1

# Установить Python-зависимость (пример)
pip install pydantic-settings

# Запустить сервер
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000

# Генерация шаблона
python scripts\generate_resume_template.py

# Отладочный лог вручную
curl -X POST http://127.0.0.1:8000/api/debug/log -H "Content-Type: application/json" -d "{\"source\":\"test\",\"action\":\"sample\"}"

# Сборка фронтенда
cd backend/frontend
npm install
npm run build
```

## Примечания
- PDF экспорт работает только на системах с установленным Word (docx2pdf).
- HTML-превью (mammoth) может отличаться от Word-стилей; критичные правки делают в docx шаблоне.
- Если фронтенд сборка не отображает новые кнопки, убедитесь, что пересобрали `backend/frontend` и рестартовали сервер.
