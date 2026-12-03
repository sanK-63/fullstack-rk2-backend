-- Тестовые данные (минимум 5 строк в основных таблицах)
-- Пароли в открытом виде НЕ хранятся — ниже примеры хешей (bcrypt)

-- Пользователи (пароль для всех: password123, хеш сгенерирован bcrypt)
INSERT INTO users (email, password_hash, name) VALUES
('admin@example.com', '$2a$10$uVmYbWsPwyi64glR8DgHaOtNSsZ5jyVDPdcLP7Ea.7QDzlQRfPgbG', 'Администратор'),
('user1@example.com', '$2a$10$uVmYbWsPwyi64glR8DgHaOtNSsZ5jyVDPdcLP7Ea.7QDzlQRfPgbG', 'Иван Иванов'),
('user2@example.com', '$2a$10$uVmYbWsPwyi64glR8DgHaOtNSsZ5jyVDPdcLP7Ea.7QDzlQRfPgbG', 'Мария Петрова'),
('user3@example.com', '$2a$10$uVmYbWsPwyi64glR8DgHaOtNSsZ5jyVDPdcLP7Ea.7QDzlQRfPgbG', 'Алексей Сидоров'),
('user4@example.com', '$2a$10$uVmYbWsPwyi64glR8DgHaOtNSsZ5jyVDPdcLP7Ea.7QDzlQRfPgbG', 'Елена Кузнецова');

-- Категории
INSERT INTO categories (name, slug) VALUES
('Электроника', 'elektronika'),
('Мебель', 'mebel'),
('Книги', 'knigi'),
('Одежда', 'odezhda'),
('Товары для дома', 'tovary-dlya-doma');

-- Товары (минимум 5 строк)
INSERT INTO products (title, description, price, category_id, user_id) VALUES
('Смартфон Samsung Galaxy', 'Современный смартфон с большим экраном', 45000.00, 1, 1),
('Офисный стул эргономичный', 'Кресло для работы за компьютером', 12000.00, 2, 2),
('Роман "Преступление и наказание"', 'Классическая литература', 650.00, 3, 3),
('Женские джинсы', 'Джинсы классического кроя', 3500.00, 4, 4),
('Набор кастрюль 5 предметов', 'Нержавеющая сталь', 8900.00, 5, 1),
('Наушники Bluetooth', 'Беспроводные наушники с шумоподавлением', 7500.00, 1, 2),
('Книга по JavaScript', 'Учебник программирования', 1200.00, 3, 3);
