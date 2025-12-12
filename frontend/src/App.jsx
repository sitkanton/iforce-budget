import { useEffect, useMemo, useState } from "react";
import {
  getCategories,
  getExpenses,
  createExpense,
  deleteExpense,
  reportByCategory
} from "./api";
import "./styles.css";

export default function App() {
  const [categories, setCategories] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [report, setReport] = useState([]);

  const [filters, setFilters] = useState({ from: "", to: "", categoryId: "" });

  const [form, setForm] = useState({
    date: new Date().toISOString().slice(0, 10),
    amount: "",
    categoryId: "",
    description: ""
  });

  const total = useMemo(() => {
    return expenses.reduce((s, e) => s + Number(e.amount || 0), 0);
  }, [expenses]);

  async function loadAll() {
    const cats = await getCategories();
    setCategories(cats);

    const catId = form.categoryId || (cats[0]?.id ?? "");
    setForm(f => ({ ...f, categoryId: catId }));

    const exps = await getExpenses({
      from: filters.from || undefined,
      to: filters.to || undefined,
      categoryId: filters.categoryId || undefined
    });
    setExpenses(exps);

    const rep = await reportByCategory({
      from: filters.from || undefined,
      to: filters.to || undefined
    });
    setReport(rep);
  }

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function onApplyFilters() {
    await loadAll();
  }

  async function onAddExpense(e) {
    e.preventDefault();
    const payload = {
      date: form.date,
      amount: Number(form.amount),
      categoryId: Number(form.categoryId),
      description: form.description?.trim() || null
    };
    await createExpense(payload);
    setForm(f => ({ ...f, amount: "", description: "" }));
    await loadAll();
  }

  async function onDelete(id) {
    await deleteExpense(id);
    await loadAll();
  }

  return (
    <div className="wrap">
      <header className="header">
        <h1>Учёт расходов отдела разработки</h1>
        <p className="muted">ООО «Ай-ФОРС»</p>
      </header>

      <section className="card">
        <h2>Фильтры</h2>
        <div className="grid">
          <label>
            С
            <input
              type="date"
              value={filters.from}
              onChange={(e) => setFilters(f => ({ ...f, from: e.target.value }))}
            />
          </label>

          <label>
            По
            <input
              type="date"
              value={filters.to}
              onChange={(e) => setFilters(f => ({ ...f, to: e.target.value }))}
            />
          </label>

          <label>
            Категория
            <select
              value={filters.categoryId}
              onChange={(e) => setFilters(f => ({ ...f, categoryId: e.target.value }))}
            >
              <option value="">Все</option>
              {categories.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </label>

          <button className="btn" onClick={onApplyFilters}>Применить</button>
        </div>
      </section>

      <section className="card">
        <h2>Добавление расхода</h2>
        <form className="grid" onSubmit={onAddExpense}>
          <label>
            Дата
            <input
              type="date"
              required
              value={form.date}
              onChange={(e) => setForm(f => ({ ...f, date: e.target.value }))}
            />
          </label>

          <label>
            Сумма
            <input
              type="number"
              step="0.01"
              required
              value={form.amount}
              onChange={(e) => setForm(f => ({ ...f, amount: e.target.value }))}
            />
          </label>

          <label>
            Категория
            <select
              required
              value={form.categoryId}
              onChange={(e) => setForm(f => ({ ...f, categoryId: e.target.value }))}
            >
              {categories.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </label>

          <label className="span2">
            Описание
            <input
              value={form.description}
              onChange={(e) => setForm(f => ({ ...f, description: e.target.value }))}
              placeholder="Например: продление лицензии IDE"
            />
          </label>

          <button className="btn" type="submit">Сохранить</button>
        </form>
      </section>

      <section className="card">
        <h2>Расходы</h2>
        <div className="muted">Итого по выбранным фильтрам: <b>{total.toFixed(2)}</b></div>

        <div className="table">
          <div className="row head">
            <div>Дата</div>
            <div>Категория</div>
            <div>Сумма</div>
            <div>Описание</div>
            <div></div>
          </div>

          {expenses.map(e => (
            <div className="row" key={e.id}>
              <div>{e.date}</div>
              <div>{e.categoryName}</div>
              <div>{Number(e.amount).toFixed(2)}</div>
              <div className="muted">{e.description || "—"}</div>
              <div>
                <button className="btn danger" onClick={() => onDelete(e.id)}>
                  Удалить
                </button>
              </div>
            </div>
          ))}

          {expenses.length === 0 && (
            <div className="muted" style={{ padding: "12px" }}>
              Нет данных для отображения.
            </div>
          )}
        </div>
      </section>

      <section className="card">
        <h2>Отчёт: суммы по категориям</h2>
        <div className="table">
          <div className="row head">
            <div>Категория</div>
            <div>Сумма</div>
          </div>
          {report.map(r => (
            <div className="row" key={r.category}>
              <div>{r.category}</div>
              <div>{Number(r.total).toFixed(2)}</div>
            </div>
          ))}
          {report.length === 0 && (
            <div className="muted" style={{ padding: "12px" }}>
              Нет данных.
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
