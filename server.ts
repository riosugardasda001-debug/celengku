import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";

const db = new Database("celengku.db");

// Initialize database
db.exec(`
  CREATE TABLE IF NOT EXISTS profile (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    current_savings REAL DEFAULT 0,
    monthly_income REAL DEFAULT 0,
    fixed_expenses REAL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS goals (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    target_amount REAL NOT NULL,
    current_amount REAL DEFAULT 0,
    deadline TEXT NOT NULL,
    image_url TEXT,
    priority INTEGER DEFAULT 0,
    daily_target REAL DEFAULT 0
  );

  -- Ensure daily_target column exists for existing databases
  PRAGMA table_info(goals);
`);

try {
  db.exec("ALTER TABLE goals ADD COLUMN daily_target REAL DEFAULT 0");
} catch (e) {
  // Column already exists
}

db.exec(`
  CREATE TABLE IF NOT EXISTS transactions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT NOT NULL,
    description TEXT NOT NULL,
    category TEXT NOT NULL,
    amount REAL NOT NULL,
    type TEXT CHECK(type IN ('income', 'expense')) NOT NULL,
    goal_impact TEXT
  );
`);

// Seed initial data if empty
const profileCount = db.prepare("SELECT COUNT(*) as count FROM profile").get() as { count: number };
if (profileCount.count === 0) {
  db.prepare("INSERT INTO profile (id, current_savings, monthly_income, fixed_expenses) VALUES (1, 10000000, 8500000, 3000000)").run();
}

const goalsCount = db.prepare("SELECT COUNT(*) as count FROM goals").get() as { count: number };
if (goalsCount.count === 0) {
  db.prepare("INSERT INTO goals (name, target_amount, current_amount, deadline, image_url, priority, daily_target) VALUES (?, ?, ?, ?, ?, ?, ?)").run(
    "iPhone 15 Pro", 15000000, 2000000, "2026-05-25", "https://images.unsplash.com/photo-1696446701796-da61225697cc?q=80&w=800", 1, 50000
  );
  db.prepare("INSERT INTO goals (name, target_amount, current_amount, deadline, image_url, priority, daily_target) VALUES (?, ?, ?, ?, ?, ?, ?)").run(
    "Dana Darurat", 10000000, 3200000, "2024-12-12", "https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?q=80&w=800", 0, 25000
  );
  db.prepare("INSERT INTO goals (name, target_amount, current_amount, deadline, image_url, priority, daily_target) VALUES (?, ?, ?, ?, ?, ?, ?)").run(
    "Liburan ke Bali", 7500000, 1500000, "2025-08-10", "https://images.unsplash.com/photo-1537996194471-e657df975ab4?q=80&w=800", 0, 15000
  );
}

async function startServer() {
  const app = express();
  app.use(express.json());
  const PORT = 3000;

  // API Routes
  app.get("/api/profile", (req, res) => {
    const profile = db.prepare("SELECT * FROM profile WHERE id = 1").get();
    res.json(profile);
  });

  app.post("/api/profile", (req, res) => {
    const { current_savings, monthly_income, fixed_expenses } = req.body;
    db.prepare("UPDATE profile SET current_savings = ?, monthly_income = ?, fixed_expenses = ? WHERE id = 1")
      .run(current_savings, monthly_income, fixed_expenses);
    res.json({ success: true });
  });

  app.get("/api/goals", (req, res) => {
    const goals = db.prepare("SELECT * FROM goals ORDER BY priority DESC, id ASC").all();
    res.json(goals);
  });

  app.post("/api/goals", (req, res) => {
    const { name, target_amount, current_amount, deadline, image_url, priority, daily_target } = req.body;
    const result = db.prepare("INSERT INTO goals (name, target_amount, current_amount, deadline, image_url, priority, daily_target) VALUES (?, ?, ?, ?, ?, ?, ?)")
      .run(name, target_amount, current_amount || 0, deadline, image_url, priority || 0, daily_target || 0);
    const newGoal = db.prepare("SELECT * FROM goals WHERE id = ?").get(result.lastInsertRowid);
    res.json(newGoal);
  });

  app.put("/api/goals/:id", (req, res) => {
    const { id } = req.params;
    const { name, target_amount, current_amount, deadline, image_url, priority, daily_target } = req.body;
    db.prepare("UPDATE goals SET name = ?, target_amount = ?, current_amount = ?, deadline = ?, image_url = ?, priority = ?, daily_target = ? WHERE id = ?")
      .run(name, target_amount, current_amount, deadline, image_url, priority, daily_target, id);
    const updatedGoal = db.prepare("SELECT * FROM goals WHERE id = ?").get(id);
    res.json(updatedGoal);
  });

  app.delete("/api/goals/:id", (req, res) => {
    const { id } = req.params;
    db.prepare("DELETE FROM goals WHERE id = ?").run(id);
    res.json({ success: true });
  });

  app.get("/api/transactions", (req, res) => {
    const transactions = db.prepare("SELECT * FROM transactions ORDER BY date DESC, id DESC").all();
    res.json(transactions);
  });

  app.post("/api/transactions", (req, res) => {
    const { date, description, category, amount, type, goal_impact } = req.body;
    const result = db.prepare("INSERT INTO transactions (date, description, category, amount, type, goal_impact) VALUES (?, ?, ?, ?, ?, ?)")
      .run(date, description, category, amount, type, goal_impact);
    const newTx = db.prepare("SELECT * FROM transactions WHERE id = ?").get(result.lastInsertRowid);
    res.json(newTx);
  });

  app.delete("/api/transactions/:id", (req, res) => {
    const { id } = req.params;
    db.prepare("DELETE FROM transactions WHERE id = ?").run(id);
    res.json({ success: true });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
