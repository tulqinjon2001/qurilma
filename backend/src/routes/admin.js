import express from 'express';
import { pool } from '../db/index.js';
import { authMiddleware, adminOnly } from '../middleware/auth.js';

const router = express.Router();

router.use(authMiddleware);
router.use(adminOnly);

// Barcha buyurtmalar
router.get('/orders', async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT o.*, u.email, u.full_name, u.phone,
        (SELECT json_agg(json_build_object('product_id', oi.product_id, 'name', p.name, 'quantity', oi.quantity, 'price', oi.price))
         FROM order_items oi JOIN products p ON p.id = oi.product_id WHERE oi.order_id = o.id) as items
       FROM orders o
       JOIN users u ON u.id = o.user_id
       ORDER BY o.created_at DESC`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Buyurtma statusini o'zgartirish
router.patch('/orders/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const allowed = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];
    if (!allowed.includes(status)) return res.status(400).json({ error: 'Noto\'g\'ri status' });
    const { rows } = await pool.query(
      'UPDATE orders SET status = $1 WHERE id = $2 RETURNING *',
      [status, req.params.id]
    );
    if (!rows[0]) return res.status(404).json({ error: 'Buyurtma topilmadi' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Admin sozlamalari (Telegram)
router.get('/settings', async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT telegram_bot_token, telegram_chat_id FROM admin_settings LIMIT 1');
    const s = rows[0] || {};
    res.json({
      telegram_bot_token: s.telegram_bot_token ? '***' + s.telegram_bot_token.slice(-4) : '',
      telegram_chat_id: s.telegram_chat_id || '',
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Mijozlar
router.get('/customers', async (req, res) => {
  try {
    const { rows } = await pool.query(
      'SELECT id, email, full_name, phone, created_at FROM users WHERE role = $1 ORDER BY created_at DESC',
      ['customer']
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/settings', async (req, res) => {
  try {
    const { telegram_bot_token, telegram_chat_id } = req.body;
    await pool.query(
      `UPDATE admin_settings SET 
        telegram_bot_token = COALESCE(NULLIF($1::text, ''), telegram_bot_token),
        telegram_chat_id = COALESCE(NULLIF($2::text, ''), telegram_chat_id),
        updated_at = CURRENT_TIMESTAMP
       WHERE id = 1`
    , [telegram_bot_token ?? '', telegram_chat_id ?? '']);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
