import express from 'express';
import { eq } from 'drizzle-orm';
import { db } from '../db.js';
import { categories } from '../schema.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// GET /api/categories — список категорий
router.get('/', async (req, res) => {
  try {
    const list = await db.select().from(categories);
    return res.status(200).json(list);
  } catch (err) {
    console.error('Get categories error:', err);
    return res.status(500).json({ error: 'Внутренняя ошибка сервера' });
  }
});

// POST /api/categories — создать категорию (только авторизован)
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { name, slug } = req.body;

    if (!name || !slug) {
      return res.status(400).json({ error: 'Поля name и slug обязательны' });
    }

    const existing = await db.select().from(categories).where(eq(categories.slug, slug));
    if (existing.length > 0) {
      return res.status(409).json({ error: 'Категория с таким slug уже существует' });
    }

    const [cat] = await db.insert(categories).values({ name, slug }).returning();
    return res.status(201).json(cat);
  } catch (err) {
    console.error('Create category error:', err);
    return res.status(500).json({ error: 'Внутренняя ошибка сервера' });
  }
});

// PUT /api/categories/:id — обновить категорию (только авторизован)
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { name, slug } = req.body;

    if (isNaN(id)) {
      return res.status(400).json({ error: 'Неверный ID категории' });
    }

    const existing = await db.select().from(categories).where(eq(categories.id, id));
    if (existing.length === 0) {
      return res.status(404).json({ error: 'Категория не найдена' });
    }

    const updateData = {};
    if (name !== undefined) updateData.name = name;
    if (slug !== undefined) updateData.slug = slug;

    const [updated] = await db.update(categories)
      .set(updateData)
      .where(eq(categories.id, id))
      .returning();

    return res.status(200).json(updated);
  } catch (err) {
    console.error('Update category error:', err);
    return res.status(500).json({ error: 'Внутренняя ошибка сервера' });
  }
});

// DELETE /api/categories/:id — удалить категорию (только авторизован)
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const id = parseInt(req.params.id);

    if (isNaN(id)) {
      return res.status(400).json({ error: 'Неверный ID категории' });
    }

    const existing = await db.select().from(categories).where(eq(categories.id, id));
    if (existing.length === 0) {
      return res.status(404).json({ error: 'Категория не найдена' });
    }

    await db.delete(categories).where(eq(categories.id, id));
    return res.status(200).json({ message: 'Категория удалена' });
  } catch (err) {
    console.error('Delete category error:', err);
    return res.status(500).json({ error: 'Внутренняя ошибка сервера' });
  }
});

export default router;
