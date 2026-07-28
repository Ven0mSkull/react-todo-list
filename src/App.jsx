import { useState, useEffect, useRef } from "react";

const STORAGE_KEY = "tasklog.todos.v1";

function loadTodos() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function makeId() {
  return typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : String(Date.now()) + Math.random().toString(16).slice(2);
}

export default function App() {
  const [todos, setTodos] = useState(loadTodos);
  const [draft, setDraft] = useState("");
  const [filter, setFilter] = useState("all"); // all | active | completed
  const [editingId, setEditingId] = useState(null);
  const [editDraft, setEditDraft] = useState("");
  const editInputRef = useRef(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  }, [todos]);

  useEffect(() => {
    if (editingId && editInputRef.current) {
      editInputRef.current.focus();
      editInputRef.current.select();
    }
  }, [editingId]);

  function addTodo(e) {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    setTodos((prev) => [
      { id: makeId(), text, done: false, createdAt: Date.now() },
      ...prev
    ]);
    setDraft("");
  }

  function toggleTodo(id) {
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t))
    );
  }

  function deleteTodo(id) {
    setTodos((prev) => prev.filter((t) => t.id !== id));
  }

  function startEditing(todo) {
    setEditingId(todo.id);
    setEditDraft(todo.text);
  }

  function commitEdit(id) {
    const text = editDraft.trim();
    setTodos((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t;
        return { ...t, text: text || t.text };
      })
    );
    setEditingId(null);
  }

  function clearCompleted() {
    setTodos((prev) => prev.filter((t) => !t.done));
  }

  const visibleTodos = todos.filter((t) => {
    if (filter === "active") return !t.done;
    if (filter === "completed") return t.done;
    return true;
  });

  const remaining = todos.filter((t) => !t.done).length;
  const hasCompleted = todos.some((t) => t.done);

  return (
    <div className="page">
      <div className="card">
        <header className="header">
          <h1>Tasklog</h1>
          <p className="subtitle">A small, focused list for the day ahead.</p>
        </header>

        <form className="add-form" onSubmit={addTodo}>
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Add a task and press Enter…"
            aria-label="New task"
          />
          <button type="submit" disabled={!draft.trim()}>
            Add
          </button>
        </form>

        {todos.length === 0 ? (
          <div className="empty">Nothing here yet — add your first task above.</div>
        ) : (
          <ul className="todo-list">
            {visibleTodos.map((todo) => (
              <li key={todo.id} className={todo.done ? "todo done" : "todo"}>
                <label className="todo-main">
                  <input
                    type="checkbox"
                    checked={todo.done}
                    onChange={() => toggleTodo(todo.id)}
                  />
                  {editingId === todo.id ? (
                    <input
                      ref={editInputRef}
                      className="edit-input"
                      value={editDraft}
                      onChange={(e) => setEditDraft(e.target.value)}
                      onBlur={() => commitEdit(todo.id)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") commitEdit(todo.id);
                        if (e.key === "Escape") setEditingId(null);
                      }}
                    />
                  ) : (
                    <span
                      className="todo-text"
                      onDoubleClick={() => startEditing(todo)}
                      title="Double-click to edit"
                    >
                      {todo.text}
                    </span>
                  )}
                </label>
                <button
                  className="delete-btn"
                  onClick={() => deleteTodo(todo.id)}
                  aria-label={`Delete "${todo.text}"`}
                >
                  ×
                </button>
              </li>
            ))}
            {visibleTodos.length === 0 && (
              <li className="empty-filtered">No tasks in this view.</li>
            )}
          </ul>
        )}

        <footer className="footer">
          <span className="count">
            {remaining} {remaining === 1 ? "task" : "tasks"} left
          </span>

          <div className="filters">
            {["all", "active", "completed"].map((f) => (
              <button
                key={f}
                className={filter === f ? "filter active" : "filter"}
                onClick={() => setFilter(f)}
              >
                {f[0].toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>

          <button
            className="clear-btn"
            onClick={clearCompleted}
            disabled={!hasCompleted}
          >
            Clear completed
          </button>
        </footer>
      </div>
    </div>
  );
}
