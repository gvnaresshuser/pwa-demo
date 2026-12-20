import express from "express";
import cors from "cors";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import { pool, initializeDatabase } from "./db.js";

dotenv.config();
const app = express();
app.use(cors({ origin: process.env.CLIENT_ORIGIN?.split(",") || true }));
app.use(express.json());

function requireAdmin(req, res, next) {
  const token = req.headers.authorization?.replace(/^Bearer\s+/i, "");
  if (!token) return res.status(401).json({ message: "Admin login required." });
  try {
    req.admin = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({ message: "Session expired. Please login again." });
  }
}

app.get("/api/health", (_req, res) => res.json({ status: "ok" }));

app.get("/api/records", async (_req, res) => {
  try {
    const { rows } = await pool.query(
      "SELECT id, title, description, category, created_at FROM pwa_table ORDER BY id DESC"
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Could not fetch records." });
  }
});

app.post("/api/admin/login", (req, res) => {
  const { username, password } = req.body;
  if (username !== process.env.ADMIN_USERNAME || password !== process.env.ADMIN_PASSWORD) {
    return res.status(401).json({ message: "Invalid username or password." });
  }
  const token = jwt.sign({ username, role: "admin" }, process.env.JWT_SECRET, { expiresIn: "4h" });
  res.json({ token, username });
});

app.post("/api/records", requireAdmin, async (req, res) => {
  const { title, description = "", category = "" } = req.body;
  if (!title?.trim()) return res.status(400).json({ message: "Title is required." });
  try {
    const { rows } = await pool.query(
      "INSERT INTO pwa_table (title, description, category) VALUES ($1, $2, $3) RETURNING *",
      [title.trim(), description, category]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Could not create record." });
  }
});

app.put("/api/records/:id", requireAdmin, async (req, res) => {
  const { title, description = "", category = "" } = req.body;
  if (!title?.trim()) return res.status(400).json({ message: "Title is required." });
  try {
    const { rows } = await pool.query(
      "UPDATE pwa_table SET title=$1, description=$2, category=$3 WHERE id=$4 RETURNING *",
      [title.trim(), description, category, req.params.id]
    );
    if (!rows.length) return res.status(404).json({ message: "Record not found." });
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Could not update record." });
  }
});

app.delete("/api/records/:id", requireAdmin, async (req, res) => {
  try {
    const result = await pool.query("DELETE FROM pwa_table WHERE id=$1", [req.params.id]);
    if (!result.rowCount) return res.status(404).json({ message: "Record not found." });
    res.json({ message: "Record deleted." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Could not delete record." });
  }
});

const port = process.env.PORT || 5000;
initializeDatabase()
  .then(() => app.listen(port, () => console.log(`API running on http://localhost:${port}`)))
  .catch(err => {
    console.error("Database initialization failed:", err);
    process.exit(1);
  });