import express from 'express';
import { db } from '../db.js';
import { products, categories, users } from '../schema.js';
import { eq, and, ilike } from 'drizzle-orm';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// GET /api/products — список товаров с JOIN (категория + автор)
// Фильтрация: ?category=1 (id категории) или ?category=elektronika (slug)
// Поиск: ?search=iphone
router.get('/', async (req, res) => {
  try {
    const { category, search } = req.query;

    let query = db
      .select({
        id: products.id,
        title: products.title,
        description: products.description,
        price: products.price,
        category_id: products.category_id,
        category_name: categories.name,
        user_id: products.user_id,
        user_name: users.name,
        created_at: products.created_at,
      })
      .from(products)
      .leftJoin(categories, eq(products.category_id, categories.id))
      .leftJoin(users, eq(products.user_id, users.id));

    const conditions = [];

    if (category) {
      // Если category — число, фильтруем по id; иначе по slug
      if (!isNaN(parseInt(category))) {
        conditions.push(eq(products.category_id, parseInt(category)));
      } else {
        conditions.push(eq(categories.slug, category));
      }
    }

    if (search) {
      conditions.push(ilike(products.title, `%${search}%`));
    }

    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }

    const list = await query;
    return res.status(200).json(list);
  } catch (err) {
    console.error('Get products error:', err);
    return res.status(500).json({ error: 'Внутренняя ошибка сервера' });
  }
});

// GET /api/products/:id — один товар с JOIN
router.get('/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ error: 'Неверный ID товара' });
    }

    const [item] = await db
      .select({
        id: products.id,
        title: products.title,
        description: products.description,
        price: products.price,
        category_id: products.category_id,
        category_name: categories.name,
        user_id: products.user_id,
        user_name: users.name,
        created_at: products.created_at,
      })
      .from(products)
      .leftJoin(categories, eq(products.category_id, categories.id))
      .leftJoin(users, eq(products.user_id, users.id))
      .where(eq(products.id, id));

    if (!item) {
      return res.status(404).json({ error: 'Товар не найден' });
    }

    return res.status(200).json(item);
  } catch (err) {
    console.error('Get product error:', err);
    return res.status(500).json({ error: 'Внутренняя ошибка сервера' });
  }
});

// POST /api/products — создать товар (только авторизован)
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { title, description, price, category_id } = req.body;

    if (!title || !price) {
      return res.status(400).json({ error: 'Поля title и price обязательны' });
    }

    const userId = req.user?.id;

    const [item] = await db.insert(products).values({
      title,
      description: description || null,
      price,
      category_id: category_id || null,
      user_id: userId,
    }).returning();

    return res.status(201).json(item);
  } catch (err) {
    console.error('Create product error:', err);
    return res.status(500).json({ error: 'Внутренняя ошибка сервера' });
  }
});

// PUT /api/products/:id — обновить товар (только авторизован)
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ error: 'Неверный ID товара' });
    }

    const existing = await db.select().from(products).where(eq(products.id, id));
    if (existing.length === 0) {
      return res.status(404).json({ error: 'Товар не найден' });
    }

    const { title, description, price, category_id } = req.body;

    const [updated] = await db.update(products)
      .set({
        title: title || undefined,
        description: description !== undefined ? description : undefined,
        price: price || undefined,
        category_id: category_id !== undefined ? category_id : undefined,
      })
      .where(eq(products.id, id))
      .returning();

    return res.status(200).json(updated);
  } catch (err) {
    console.error('Update product error:', err);
    return res.status(500).json({ error: 'Внутренняя ошибка сервера' });
  }
});

// DELETE /api/products/:id — удалить товар (только авторизован)
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ error: 'Неверный ID товара' });
    }

    const existing = await db.select().from(products).where(eq(products.id, id));
    if (existing.length === 0) {
      return res.status(404).json({ error: 'Товар не найден' });
    }

    await db.delete(products).where(eq(products.id, id));
    return res.status(200).json({ message: 'Товар удалён' });
  } catch (err) {
    console.error('Delete product error:', err);
    return res.status(500).json({ error: 'Внутренняя ошибка сервера' });
  }
});

export default router;
