const BASE = "http://localhost:3000/api";

export async function getCategories() {
  const r = await fetch(`${BASE}/categories`);
  return r.json();
}

export async function getExpenses(filters = {}) {
  const p = new URLSearchParams();
  if (filters.from) p.set("from", filters.from);
  if (filters.to) p.set("to", filters.to);
  if (filters.categoryId) p.set("categoryId", String(filters.categoryId));
  const r = await fetch(`${BASE}/expenses?${p.toString()}`);
  return r.json();
}

export async function createExpense(payload) {
  const r = await fetch(`${BASE}/expenses`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  if (!r.ok) throw new Error((await r.json()).message || "Ошибка");
  return r.json();
}

export async function deleteExpense(id) {
  const r = await fetch(`${BASE}/expenses/${id}`, { method: "DELETE" });
  if (!r.ok) throw new Error((await r.json()).message || "Ошибка");
  return r.json();
}

export async function reportByCategory(filters = {}) {
  const p = new URLSearchParams();
  if (filters.from) p.set("from", filters.from);
  if (filters.to) p.set("to", filters.to);
  const r = await fetch(`${BASE}/report/by-category?${p.toString()}`);
  return r.json();
}

