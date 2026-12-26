# Публикация приложения (ЛР 10)

## Публичные адреса

- Frontend: https://study-manager-u8du.onrender.com
- Health backend: https://study-manager-api.onrender.com/api/health
- Репозиторий: https://github.com/dlnamytr11/EducationManager-app

## Сервисы и команды

| Сервис | Тип | Root Directory | Build | Start / Publish |
|---|---|---|---|---|
| backend | Web Service (Node) | `backend` | `npm ci && npm run build` | `npm start` |
| frontend | Static Site | `frontend` | `npm ci && npm run build` | Publish Directory `dist` |

Правило SPA fallback у static site: `/*` → `/index.html`, действие Rewrite.
Backend слушает `0.0.0.0` и порт из `PORT`.

## Переменные окружения (только имена)

Backend: `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `FRONTEND_ORIGIN`, `NODE_VERSION`. `PORT` задаёт платформа.
Frontend (задаются при сборке): `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `VITE_API_BASE_URL`, `NODE_VERSION`.

`VITE_API_BASE_URL` без завершающего `/` и без `/api`. `FRONTEND_ORIGIN` это точный origin сайта без слэша, можно несколько через запятую.
Secret key, service_role и пароль базы не используются.

## База данных

Один проект Supabase для разработки и публикации. Миграции применены в порядке:
`202611160001_initial_schema.sql`, `202611230001_assignments_owner_policies.sql`, `202611300001_assignments_indexes.sql`, затем `seed.sql`. Схема проверена запросами к `pg_policies`, `role_table_grants`, `pg_indexes`.

## Supabase Auth

- Site URL: https://study-manager-u8du.onrender.com
- Redirect URLs: `https://study-manager-u8du.onrender.com`, `https://study-manager-u8du.onrender.com/**`, `http://localhost:5173` и `http://localhost:5173/**`.
- Подтверждение email включено.

## Проверки после публикации

Чистый сеанс (приватное окно, телефон): регистрация и подтверждение email, вход, создание (POST к Node, 201), перезагрузка, изменение, фильтры, сводка, второй аккаунт, удаление, выход. Недоступный API, 401 и ошибка валидации различаются, форма не теряет данные. Секреты в репозитории, истории Git и сборке не найдены.

## Известные ограничения

- Бесплатный web service засыпает после простоя: первый запрос после паузы может занимать около минуты.
- Встроенная почта Supabase имеет лимит писем в час.
- Чтение, изменение и удаление заданий идут напрямую в Supabase под RLS, создание и сводка через Node API.