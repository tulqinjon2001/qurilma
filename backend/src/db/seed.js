import "dotenv/config";
import bcrypt from "bcryptjs";
import { pool } from "./index.js";

async function seed() {
  const email = process.env.ADMIN_EMAIL || "bobomirzayevtulqin@gmail.com";
  const password = process.env.ADMIN_PASSWORD || "tulqin";
  const hash = await bcrypt.hash(password, 10);
  try {
    await pool.query(
      `INSERT INTO users (email, password_hash, full_name, role) 
       VALUES ($1, $2, 'Admin', 'admin') 
       ON CONFLICT (email) DO NOTHING`,
      [email, hash],
    );
    console.log("Admin yaratildi:", email, "/ parol:", password);
  } catch (err) {
    console.error(err);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

seed();
