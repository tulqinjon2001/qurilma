import express from 'express';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import { authMiddleware, adminOnly } from '../middleware/auth.js';
import fs from 'fs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadsDir = path.join(__dirname, '../../uploads');

if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname) || '.jpg';
    const name = Date.now() + '-' + Math.random().toString(36).slice(2) + ext;
    cb(null, name);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const ok = /^image\/(jpeg|jpg|png|gif|webp)$/i.test(file.mimetype);
    cb(null, ok);
  },
});

const router = express.Router();

const uploadSingle = upload.single('image');
const uploadMultiple = upload.array('images', 10);

router.post('/', authMiddleware, adminOnly, (req, res, next) => {
  uploadSingle(req, res, (err) => {
    if (err) {
      if (err.code === 'LIMIT_FILE_SIZE') return res.status(400).json({ error: 'Rasm 5 MB dan kichik bo\'lishi kerak' });
      if (err.message) return res.status(400).json({ error: err.message });
      return res.status(400).json({ error: 'Rasm formati noto\'g\'ri (JPEG, PNG, GIF, WebP)' });
    }
    next();
  });
}, (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Rasm tanlanmadi' });
  res.json({ url: '/api/uploads/' + req.file.filename });
});

router.post('/multiple', authMiddleware, adminOnly, (req, res, next) => {
  uploadMultiple(req, res, (err) => {
    if (err) {
      if (err.code === 'LIMIT_FILE_SIZE') return res.status(400).json({ error: 'Rasm 5 MB dan kichik bo\'lishi kerak' });
      if (err.code === 'LIMIT_FILE_COUNT') return res.status(400).json({ error: 'Maksimum 10 ta rasm' });
      return res.status(400).json({ error: 'Rasm formati noto\'g\'ri (JPEG, PNG, GIF, WebP)' });
    }
    next();
  });
}, (req, res) => {
  if (!req.files?.length) return res.status(400).json({ error: 'Rasmlar tanlanmadi' });
  const urls = req.files.map((f) => '/api/uploads/' + f.filename);
  res.json({ urls });
});

export default router;
