import express from 'express';
import { pool } from '../db/index.js';
import { authMiddleware, adminOnly } from '../middleware/auth.js';

const router = express.Router();

// Public: barcha mahsulotlar
router.get('/', async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM products ORDER BY created_at DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM products WHERE id = $1', [req.params.id]);
    if (!rows[0]) return res.status(404).json({ error: 'Mahsulot topilmadi' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Admin: qo'shish
router.post('/', authMiddleware, adminOnly, async (req, res) => {
  try {
    const { name, description, price, image_url, images, category, stock } = req.body;
    if (!name || price == null) return res.status(400).json({ error: 'Nomi va narxi kerak' });
    const imgs = Array.isArray(images) ? images : (image_url ? [image_url] : []);
    const imgUrl = imgs[0] || image_url || null;
    const { rows } = await pool.query(
      'INSERT INTO products (name, description, price, image_url, images, category, stock) VALUES ($1, $2, $3, $4, $5::jsonb, $6, $7) RETURNING *',
      [name, description || null, parseFloat(price), imgUrl, JSON.stringify(imgs), category || 'Boshqa', stock != null ? parseInt(stock) : 0]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Admin: o'zgartirish
router.put('/:id', authMiddleware, adminOnly, async (req, res) => {
  try {
    const { name, description, price, image_url, images, category, stock } = req.body;
    const imgs = Array.isArray(images) ? images : (image_url ? [image_url] : []);
    const imgUrl = imgs[0] || image_url || null;
    const { rows } = await pool.query(
      `UPDATE products SET 
        name = COALESCE($2, name),
        description = COALESCE($3, description),
        price = COALESCE($4, price),
        image_url = COALESCE($5, image_url),
        images = COALESCE($6::jsonb, images),
        category = COALESCE($7, category),
        stock = COALESCE($8, stock)
      WHERE id = $1 RETURNING *`,
      [req.params.id, name, description, price ? parseFloat(price) : null, imgUrl, JSON.stringify(imgs), category, stock != null ? parseInt(stock) : null]
    );
    if (!rows[0]) return res.status(404).json({ error: 'Mahsulot topilmadi' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Admin: o'chirish
router.delete('/:id', authMiddleware, adminOnly, async (req, res) => {
  try {
    const { rowCount } = await pool.query('DELETE FROM products WHERE id = $1', [req.params.id]);
    if (!rowCount) return res.status(404).json({ error: 'Mahsulot topilmadi' });
    res.json({ deleted: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
