import express from 'express';
import { pool } from '../db/index.js';
import { authMiddleware } from '../middleware/auth.js';
import { sendOrderNotification } from '../services/telegram.js';

const router = express.Router();

// Mijoz: buyurtma yaratish
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { items, address, latitude, longitude } = req.body;
    if (!items?.length || !address) return res.status(400).json({ error: 'Savat va manzil kerak' });

    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      let total = 0;
      const orderItems = [];
      for (const it of items) {
        const { rows } = await client.query('SELECT id, name, price FROM products WHERE id = $1', [it.product_id]);
        const p = rows[0];
        if (!p) throw new Error(`Mahsulot topilmadi: ${it.product_id}`);
        const qty = Math.max(1, parseInt(it.quantity) || 1);
        const sub = p.price * qty;
        total += sub;
        orderItems.push({ product_id: p.id, name: p.name, quantity: qty, price: parseFloat(p.price) });
      }

      const { rows: orderRows } = await client.query(
        `INSERT INTO orders (user_id, status, address, latitude, longitude, total_amount) 
         VALUES ($1, 'confirmed', $2, $3, $4, $5) RETURNING *`,
        [req.user.id, address, latitude || null, longitude || null, total]
      );
      const order = orderRows[0];

      for (const it of orderItems) {
        await client.query(
          'INSERT INTO order_items (order_id, product_id, quantity, price) VALUES ($1, $2, $3, $4)',
          [order.id, it.product_id, it.quantity, it.price]
        );
      }

      await client.query('COMMIT');

      // Admin va Telegram xabarnomasi
      const { rows: userRows } = await pool.query('SELECT id, email, full_name, phone FROM users WHERE id = $1', [req.user.id]);
      const { rows: settingsRows } = await pool.query('SELECT telegram_bot_token, telegram_chat_id FROM admin_settings LIMIT 1');
      const settings = settingsRows[0];
      if (settings?.telegram_bot_token && settings?.telegram_chat_id) {
        await sendOrderNotification(order, orderItems, userRows[0], settings.telegram_bot_token, settings.telegram_chat_id);
      }

      const { rows: itemsWithProducts } = await pool.query(
        `SELECT oi.*, p.name FROM order_items oi 
         JOIN products p ON p.id = oi.product_id 
         WHERE oi.order_id = $1`,
        [order.id]
      );
      res.status(201).json({ ...order, items: itemsWithProducts });
    } catch (e) {
      await client.query('ROLLBACK');
      throw e;
    } finally {
      client.release();
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Mijoz: o'z buyurtmalari
router.get('/my', authMiddleware, async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT o.*, 
        (SELECT json_agg(json_build_object('product_id', oi.product_id, 'name', p.name, 'quantity', oi.quantity, 'price', oi.price))
         FROM order_items oi JOIN products p ON p.id = oi.product_id WHERE oi.order_id = o.id) as items
       FROM orders o WHERE o.user_id = $1 ORDER BY o.created_at DESC`,
      [req.user.id]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Bitta buyurtma
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT o.*, 
        (SELECT json_agg(json_build_object('product_id', oi.product_id, 'name', p.name, 'quantity', oi.quantity, 'price', oi.price))
         FROM order_items oi JOIN products p ON p.id = oi.product_id WHERE oi.order_id = o.id) as items
       FROM orders o WHERE o.id = $1`,
      [req.params.id]
    );
    const order = rows[0];
    if (!order) return res.status(404).json({ error: 'Buyurtma topilmadi' });
    if (order.user_id !== req.user.id) return res.status(403).json({ error: 'Ruxsat yo\'q' });
    res.json(order);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
