const sqlite3 = require("sqlite3");

const DB_PATH = process.env.DB_PATH || "./iforce_budget.sqlite";
sqlite3.verbose();

const db = new sqlite3.Database(DB_PATH);

function initDb() {
  db.serialize(() => {
    db.run(`
      CREATE TABLE IF NOT EXISTS categories (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL UNIQUE
      )
    `);

    db.run(`
      CREATE TABLE IF NOT EXISTS expenses (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        date TEXT NOT NULL,
        amount REAL NOT NULL CHECK(amount >= 0),
        description TEXT,
        category_id INTEGER NOT NULL,
        FOREIGN KEY(category_id) REFERENCES categories(id)
      )
    `);

    db.get(`SELECT COUNT(*) AS c FROM categories`, (err, row) => {
      if (err) return;
      if (row.c === 0) {
        const stmt = db.prepare(`INSERT INTO categories(name) VALUES (?)`);
        ["Оборудование", "ПО и лицензии", "Облачные сервисы", "ФОТ", "Прочее"].forEach(n => stmt.run(n));
        stmt.finalize();
      }
    });
  });
}

module.exports = { db, initDb };
