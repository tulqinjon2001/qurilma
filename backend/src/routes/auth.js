import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { pool } from '../db/index.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

router.post('/register', async (req, res) => {
  try {
    const { email, password, full_name, phone } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email va parol kerak' });
    const hash = await bcrypt.hash(password, 10);
    const { rows } = await pool.query(
      'INSERT INTO users (email, password_hash, full_name, phone, role) VALUES ($1, $2, $3, $4, $5) RETURNING id, email, full_name, phone, role, created_at',
      [email, hash, full_name || null, phone || null, 'customer']
    );
    const user = rows[0];
    const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET || 'secret');
    res.json({ user, token });
  } catch (err) {
    if (err.code === '23505') return res.status(400).json({ error: 'Bu email allaqachon ro\'yxatdan o\'tgan' });
    res.status(500).json({ error: err.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email va parol kerak' });
    const { rows } = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    const user = rows[0];
    if (!user || !(await bcrypt.compare(password, user.password_hash)))
      return res.status(401).json({ error: 'Email yoki parol noto\'g\'ri' });
    const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET || 'secret');
    const { password_hash, ...safe } = user;
    res.json({ user: safe, token });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/me', authMiddleware, async (req, res) => {
  try {
    const { rows } = await pool.query(
      'SELECT id, email, full_name, phone, role, created_at FROM users WHERE id = $1',
      [req.user.id]
    );
    if (!rows[0]) return res.status(404).json({ error: 'Foydalanuvchi topilmadi' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Kod yuborish (amaldagi emailga)
router.post('/send-email-code', authMiddleware, async (req, res) => {
  try {
    const { new_email } = req.body;
    if (!new_email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(new_email))
      return res.status(400).json({ error: 'To\'g\'ri email kiriting' });
    const { rows } = await pool.query('SELECT email FROM users WHERE id = $1', [req.user.id]);
    const user = rows[0];
    if (!user) return res.status(404).json({ error: 'Foydalanuvchi topilmadi' });
    const { setCode } = await import('../services/emailCodes.js');
    const { sendCode } = await import('../services/email.js');
    const code = String(Math.floor(100000 + Math.random() * 900000));
    setCode(req.user.id, new_email, code);
    await sendCode(user.email, code);
    res.json({ ok: true, message: 'Kod amaldagi emailga yuborildi' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Email o'zgartirish (kod bilan)
router.put('/update-email', authMiddleware, async (req, res) => {
  try {
    const { new_email, code } = req.body;
    if (!new_email || !code) return res.status(400).json({ error: 'Yangi email va kod kerak' });
    const { verifyCode } = await import('../services/emailCodes.js');
    const verified = verifyCode(req.user.id, code);
    if (!verified || verified !== new_email) return res.status(400).json({ error: 'Kod noto\'g\'ri yoki muddati tugagan' });
    const { rowCount } = await pool.query('UPDATE users SET email = $1 WHERE id = $2', [new_email, req.user.id]);
    if (!rowCount) return res.status(404).json({ error: 'Foydalanuvchi topilmadi' });
    const { rows } = await pool.query('SELECT id, email, full_name, phone, role FROM users WHERE id = $1', [req.user.id]);
    res.json(rows[0]);
  } catch (err) {
    if (err.code === '23505') return res.status(400).json({ error: 'Bu email allaqachon band' });
    res.status(500).json({ error: err.message });
  }
});

// Parol o'zgartirish
router.put('/update-password', authMiddleware, async (req, res) => {
  try {
    const { current_password, new_password } = req.body;
    if (!current_password || !new_password) return res.status(400).json({ error: 'Joriy va yangi parol kerak' });
    if (new_password.length < 6) return res.status(400).json({ error: 'Yangi parol kamida 6 ta belgidan iborat bo\'lishi kerak' });
    const { rows } = await pool.query('SELECT password_hash FROM users WHERE id = $1', [req.user.id]);
    const user = rows[0];
    if (!user || !(await bcrypt.compare(current_password, user.password_hash)))
      return res.status(401).json({ error: 'Joriy parol noto\'g\'ri' });
    const hash = await bcrypt.hash(new_password, 10);
    await pool.query('UPDATE users SET password_hash = $1 WHERE id = $2', [hash, req.user.id]);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
