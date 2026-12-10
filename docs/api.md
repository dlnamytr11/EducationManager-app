# Контракт API (ЛР 8)

Базовый адрес: `http://localhost:3000` (порт задаётся переменной `PORT`).
Все ответы в формате JSON. Успех: `{ "data": ... }`, ошибка: `{ "error": { "code", "message" } }`.

## GET /api/health

Проверка доступности. Ничего не изменяет, значения окружения не возвращает.

- 200 `{ "status": "ok" }`

## POST /api/summary/assignments

Считает сводку по присланному набору заданий. Данные не сохраняются, база не используется.

Заголовок: `Content-Type: application/json`.

Тело:

```json
{ "items": [ { "status": "not_started", "dueDate": "2026-09-30" } ] }
```

- `items`: массив до 500 элементов.
- `status`: `not_started`, `in_progress` или `done`.
- `dueDate`: строка `YYYY-MM-DD` (существующая дата) или `null`.
- Готовые счётчики от клиента не принимаются, сервер считает сам.

Успех: 200

```json
{ "data": { "active": 1, "completed": 0, "overdue": 0 } }
```

Правила: `active` это задания не со статусом `done`, `completed` это `done`, `overdue` это не `done` со сроком раньше сегодняшней даты. Задание со сроком «сегодня» не просрочено. Сегодняшняя дата берётся по серверному времени UTC.

Ошибки:

| Код | `error.code` | Когда |
|---|---|---|
| 400 | `VALIDATION_ERROR` | тело не объект, `items` не массив или больше 500, неверные поля элементов, некорректный JSON |
| 404 | `NOT_FOUND` | `kind` не `assignments` (например `/api/summary/courses`) |
| 413 | `PAYLOAD_TOO_LARGE` | тело больше 100 КБ |
| 500 | `INTERNAL_ERROR` | непредвиденная ошибка, подробности только в журнале сервера |

## Любой другой маршрут

- 404 `{ "error": { "code": "NOT_FOUND", "message": "Маршрут не найден" } }`

## CORS

Разрешён origin из `FRONTEND_ORIGIN` (по умолчанию `http://localhost:5173`), методы GET и POST, заголовок `Content-Type`. CORS управляет только чтением ответа браузером, это не авторизация: сервер не проверяет, кто отправил запрос.

## Примеры запросов

```bash
curl http://localhost:3000/api/health

curl -X POST http://localhost:3000/api/summary/assignments -H "Content-Type: application/json" -d '{"items":[{"status":"done","dueDate":"2026-01-01"}]}'

curl -X POST http://localhost:3000/api/summary/assignments -H "Content-Type: application/json" -d '{"items":[{"status":"xxx"}]}'

curl -X POST http://localhost:3000/api/summary/assignments -H "Content-Type: application/json" -d '{bad'

curl -X POST http://localhost:3000/api/summary/courses -H "Content-Type: application/json" -d '{"items":[]}'

curl http://localhost:3000/api/nothing
```

## Срок жизни

`POST /api/summary/:kind` существует только в ЛР 8. В ЛР 9 он будет заменён серверной сводкой по базе данных.