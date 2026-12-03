# ER-диаграмма проекта

## Таблицы (3НФ)

### 1. users (пользователи)
| Поле | Тип | PK | FK | Описание |
|------|-----|----|----|----------|
| id | SERIAL | ✅ | | Первичный ключ |
| email | TEXT | | ❌ | Уникальный email |
| password_hash | TEXT | | ❌ | Хеш пароля (bcrypt) |
| name | TEXT | | ❌ | Имя пользователя |
| created_at | TIMESTAMP | | ❌ | Дата создания |

### 2. categories (категории товаров)
| Поле | Тип | PK | FK | Описание |
|------|-----|----|----|----------|
| id | SERIAL | ✅ | | Первичный ключ |
| name | TEXT | | ❌ | Название категории |
| slug | TEXT | | ❌ | Уникальный URL-슬러г |
| created_at | TIMESTAMP | | ❌ | Дата создания |

### 3. products (товары)
| Поле | Тип | PK | FK | Описание |
|------|-----|----|----|----------|
| id | SERIAL | ✅ | | Первичный ключ |
| title | TEXT | | ❌ | Название товара |
| description | TEXT | | ❌ | Описание |
| price | NUMERIC(10,2) | | ❌ | Цена |
| category_id | INTEGER | | ✅ categories.id | Связь 1:N (категория → товары) |
| user_id | INTEGER | | ✅ users.id | Связь 1:N (пользователь → товары) |
| created_at | TIMESTAMP | | ❌ | Дата создания |

## Связи
- **categories 1:N products** — одна категория содержит много товаров (`ON DELETE CASCADE`)
- **users 1:N products** — один пользователь добавил много товаров (`ON DELETE CASCADE`)

## Визуальная схема
```
users 1 ━━━━━━━━━━━━━━━━━━━━━ N products ━━━━━━━━━━━━━━━━━━━━━ 1 categories
  id                              user_id                           id
                                  category_id                       name
                                                                      slug
```

Файл для отрисовки: можно перенести в [draw.io](https://app.diagrams.net/) или [dbdiagram.io](https://dbdiagram.io/).
