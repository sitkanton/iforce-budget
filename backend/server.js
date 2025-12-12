const express = require("express");
const cors = require("cors");
const { db, initDb } = require("./db");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

initDb();

app.get("/api/health", (req, res) => res.json({ ok: true }));

app.get("/api/categories", (req, res) => {
  db.all(`SELECT id, name FROM categories ORDER BY name`, (err, rows) => {
    if (err) return res.status(500).json({ message: "DB error" });
    res.json(rows);
  });
});

app.post("/api/categories", (req, res) => {
  const { name } = req.body ?? {};
  if (!name || String(name).trim().length < 2) {
    return res.status(400).json({ message: "Некорректное имя категории" });
  }
  db.run(`INSERT INTO categories(name) VALUES (?)`, [String(name).trim()], function (err) {
    if (err) return res.status(400).json({ message: "Категория уже существует или ошибка БД" });
    res.status(201).json({ id: this.lastID, name: String(name).trim() });
  });
});

app.get("/api/expenses", (req, res) => {
  const { from, to, categoryId } = req.query;

  const where = [];
  const params = [];

  if (from) { where.push(`e.date >= ?`); params.push(from); }
  if (to) { where.push(`e.date <= ?`); params.push(to); }
  if (categoryId) { where.push(`e.category_id = ?`); params.push(Number(categoryId)); }

  const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";

  const sql = `
    SELECT e.id, e.date, e.amount, e.description,
           c.id AS categoryId, c.name AS categoryName
    FROM expenses e
    JOIN categories c ON c.id = e.category_id
    ${whereSql}
    ORDER BY e.date DESC, e.id DESC
  `;

  db.all(sql, params, (err, rows) => {
    if (err) return res.status(500).json({ message: "DB error" });
    res.json(rows);
  });
});

app.post("/api/expenses", (req, res) => {
  const { date, amount, description, categoryId } = req.body ?? {};

  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return res.status(400).json({ message: "Некорректная дата (YYYY-MM-DD)" });
  }
  const numAmount = Number(amount);
  if (!Number.isFinite(numAmount) || numAmount < 0) {
    return res.status(400).json({ message: "Некорректная сумма" });
  }
  const catId = Number(categoryId);
  if (!Number.isInteger(catId) || catId <= 0) {
    return res.status(400).json({ message: "Некорректная категория" });
  }

  db.run(
    `INSERT INTO expenses(date, amount, description, category_id) VALUES (?, ?, ?, ?)`,
    [date, numAmount, description ?? null, catId],
    function (err) {
      if (err) return res.status(500).json({ message: "DB error" });
      res.status(201).json({ id: this.lastID });
    }
  );
});

app.delete("/api/expenses/:id", (req, res) => {
  const id = Number(req.params.id);
  db.run(`DELETE FROM expenses WHERE id = ?`, [id], function (err) {
    if (err) return res.status(500).json({ message: "DB error" });
    if (this.changes === 0) return res.status(404).json({ message: "Не найдено" });
    res.json({ ok: true });
  });
});

app.get("/api/report/by-category", (req, res) => {
  const { from, to } = req.query;

  const where = [];
  const params = [];
  if (from) { where.push(`e.date >= ?`); params.push(from); }
  if (to) { where.push(`e.date <= ?`); params.push(to); }
  const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";

  const sql = `
    SELECT c.name AS category, ROUND(SUM(e.amount), 2) AS total
    FROM expenses e
    JOIN categories c ON c.id = e.category_id
    ${whereSql}
    GROUP BY c.id
    ORDER BY total DESC
  `;
  db.all(sql, params, (err, rows) => {
    if (err) return res.status(500).json({ message: "DB error" });
    res.json(rows);
  });
});

app.listen(PORT, () => {
  console.log(`Backend API: http://localhost:${PORT}`);
});
