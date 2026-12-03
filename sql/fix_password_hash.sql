-- Исправление хешей паролей для тестовых пользователей (пароль: password123)
UPDATE users
SET password_hash = '$2a$10$uVmYbWsPwyi64glR8DgHaOtNSsZ5jyVDPdcLP7Ea.7QDzlQRfPgbG'
WHERE email IN ('admin@example.com', 'user1@example.com', 'user2@example.com', 'user3@example.com', 'user4@example.com');
