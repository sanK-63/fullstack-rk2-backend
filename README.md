# Fullstack — Рубежный контроль 2: Backend

## Идея проекта
Мини-интернет-магазин каталога товаров. Пользователи могут регистрироваться, входить, просматривать список товаров с категориями и авторами, добавлять и редактировать собственные товары.

## Стек
- **Backend:** Node.js, Express, PostgreSQL, Drizzle ORM, bcrypt (хеш паролей), JWT (авторизация), CORS
- **Frontend:** Vanilla JS, HTML/CSS, Fetch API
- **База данных:** PostgreSQL

## Структура репозитория
```
backend/   — сервер (Express, маршруты, схема Drizzle)
frontend/  — клиент (HTML, CSS, JS)
sql/       — схема (schema.sql) и тестовые данные (seed.sql)
ER-diagram.md — описание ER-диаграммы
.env.example — пример переменных окружения
.gitignore — исключён node_modules, .env, pgdata
```

## Установка и запуск

### 1. Клонировать репозиторий
```bash
git clone <ссылка-на-репозиторий>
cd <папка-репозитория>
```

### 2. Backend
```bash
cd backend
npm install
```

Создайте файл `.env` на основе `.env.example`:
```env
PORT=3000
DATABASE_URL=postgresql://postgres:пароль@localhost:5432/rk2_backend
JWT_SECRET=ваш_секретный_ключ
```

### 3. База данных
Убедитесь, что PostgreSQL запущен. Создайте базу `rk2_backend`, затем примените схему и сиды:
```bash
psql -U postgres -d rk2_backend -f ../sql/schema.sql
psql -U postgres -d rk2_backend -f ../sql/seed.sql
```

### 4. Запуск сервера
```bash
cd backend
npm start
```
Сервер будет доступен на `http://localhost:3000`.

### 5. Фронтенд
Откройте файл `frontend/index.html` в браузере (можно через Live Server в VS Code или просто двойным кликом).

## Список эндпоинтов

### Авторизация
| Метод | Путь | Описание | Доступ |
|-------|------|----------|--------|
| POST | `/api/auth/register` | Регистрация пользователя | Público |
| POST | `/api/auth/login` | Вход, выдача JWT | Público |
| GET | `/api/auth/me` | Данные текущего пользователя | JWT |

### Категории
| Метод | Путь | Описание | Доступ |
|-------|------|----------|--------|
| GET | `/api/categories` | Список категорий | Público |
| POST | `/api/categories` | Создать категорию | JWT |
| PUT | `/api/categories/:id` | Обновить категорию | JWT |
| DELETE | `/api/categories/:id` | Удалить категорию | JWT |

### Товары
| Метод | Путь | Описание | Доступ |
|-------|------|----------|--------|
| GET | `/api/products` | Список с JOIN (категория + автор), фильтрация `?category=`, поиск `?search=` | Público |
| GET | `/api/products/:id` | Один товар с JOIN | Público |
| POST | `/api/products` | Создать товар | JWT |
| PUT | `/api/products/:id` | Обновить товар | JWT |
| DELETE | `/api/products/:id` | Удалить товар | JWT |

### Коды ответов
- `200` — успех
- `201` — создано
- `400` — ошибка валидации
- `401` — не авторизован (нет или неверный токен)
- `404` — не найдено
- `409` — конфликт (duplicate email/slug)

## Требования задания (выполнено)
- ✅ 3 таблицы (users, categories, products), связь 1:N, схема в 3НФ
- ✅ ER-диаграмма с PK/FK
- ✅ Схема в `src/schema.js` (Drizzle) и `sql/schema.sql`, осмысленный `ON DELETE`
- ✅ `sql/seed.sql` с 5+ строками
- ✅ CRUD для 2 сущностей (категории, товары)
- ✅ Список с JOIN (товар + категория + автор)
- ✅ Фильтрация `?category=` и поиск `?search=`
- ✅ Валидация и коды 200/201/400/401/404/409
- ✅ Обработка ошибок, сервер не падает
- ✅ `POST /api/auth/register`, `POST /api/auth/login`
- ✅ Пароли только хеш (bcrypt)
- ✅ JWT после входа
- ✅ Middleware защиты, без токена → 401
- ✅ `GET /api/auth/me`
- ✅ Фронтенд через Fetch API без заглушек, CORS настроен
- ✅ 2 экрана с реальными данными (список + форма)
- ✅ Токен в заголовке `Authorization`
- ✅ Показ ошибок API пользователю
- ✅ GitHub: папки `frontend` и `backend`
- ✅ `.env`, `node_modules`, `pgdata` в `.gitignore`, есть `.env.example`
- ✅ `README.md` с идеей, стек, установка, эндпоинты
