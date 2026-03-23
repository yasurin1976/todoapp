"use client";

import { useState, useRef, useEffect } from "react";

type Task = {
  id: string;
  text: string;
  done: boolean;
};

type Filter = "all" | "active" | "done";

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [input, setInput] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [removingIds, setRemovingIds] = useState<Set<string>>(new Set());
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem("tasks");
    if (saved) setTasks(JSON.parse(saved));
  }, []);

  useEffect(() => {
    localStorage.setItem("tasks", JSON.stringify(tasks));
  }, [tasks]);

  const addTask = () => {
    const text = input.trim();
    if (!text) return;
    setTasks((prev) => [
      { id: crypto.randomUUID(), text, done: false },
      ...prev,
    ]);
    setInput("");
    inputRef.current?.focus();
  };

  const toggleTask = (id: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t))
    );
  };

  const removeTask = (id: string) => {
    setRemovingIds((prev) => new Set(prev).add(id));
    setTimeout(() => {
      setTasks((prev) => prev.filter((t) => t.id !== id));
      setRemovingIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }, 200);
  };

  const clearDone = () => {
    const doneIds = tasks.filter((t) => t.done).map((t) => t.id);
    setRemovingIds(new Set(doneIds));
    setTimeout(() => {
      setTasks((prev) => prev.filter((t) => !t.done));
      setRemovingIds(new Set());
    }, 200);
  };

  const filtered = tasks.filter((t) => {
    if (filter === "active") return !t.done;
    if (filter === "done") return t.done;
    return true;
  });

  const activeCount = tasks.filter((t) => !t.done).length;
  const doneCount = tasks.filter((t) => t.done).length;

  return (
    <main className="min-h-screen flex items-start justify-center px-4 pt-16 pb-10">
      <div className="w-full max-w-lg">
        {/* Header */}
        <div className="mb-8 text-center">
          <div className="inline-flex items-center gap-2 mb-2">
            <span className="text-3xl">✓</span>
            <h1 className="text-3xl font-semibold tracking-tight text-slate-800">
              ToDo
            </h1>
          </div>
          <p className="text-sm text-slate-400 font-light">
            今日やることを整理しよう
          </p>
        </div>

        {/* Input */}
        <div className="flex gap-2 mb-6">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && !e.nativeEvent.isComposing && addTask()}
            placeholder="新しいタスクを入力..."
            className="flex-1 px-4 py-3 rounded-xl bg-white border border-slate-200 shadow-sm
                       text-slate-700 placeholder-slate-300 text-sm
                       focus:outline-none focus:ring-2 focus:ring-violet-300 focus:border-transparent
                       transition-all"
          />
          <button
            onClick={addTask}
            disabled={!input.trim()}
            className="px-5 py-3 rounded-xl bg-violet-500 text-white text-sm font-medium shadow-sm
                       hover:bg-violet-600 active:scale-95
                       disabled:opacity-40 disabled:cursor-not-allowed
                       transition-all"
          >
            追加
          </button>
        </div>

        {/* Filter tabs */}
        {tasks.length > 0 && (
          <div className="flex gap-1 mb-4 bg-white rounded-xl p-1 shadow-sm border border-slate-100">
            {(
              [
                { key: "all", label: `すべて (${tasks.length})` },
                { key: "active", label: `未完了 (${activeCount})` },
                { key: "done", label: `完了 (${doneCount})` },
              ] as { key: Filter; label: string }[]
            ).map(({ key, label }) => (
              <button
                key={key}
                onClick={() => setFilter(key)}
                className={`flex-1 py-2 rounded-lg text-xs font-medium transition-all
                  ${
                    filter === key
                      ? "bg-violet-500 text-white shadow-sm"
                      : "text-slate-400 hover:text-slate-600"
                  }`}
              >
                {label}
              </button>
            ))}
          </div>
        )}

        {/* Task list */}
        <div className="space-y-2">
          {filtered.length === 0 && (
            <div className="text-center py-16 text-slate-300 text-sm">
              {filter === "done"
                ? "完了したタスクはありません"
                : filter === "active"
                ? "未完了のタスクはありません"
                : "タスクを追加してみましょう"}
            </div>
          )}

          {filtered.map((task) => (
            <div
              key={task.id}
              className={`task-item flex items-center gap-3 px-4 py-3 rounded-xl bg-white
                         border border-slate-100 shadow-sm group
                         ${removingIds.has(task.id) ? "removing" : ""}`}
            >
              {/* Checkbox */}
              <button
                onClick={() => toggleTask(task.id)}
                className={`flex-shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center
                           transition-all
                           ${
                             task.done
                               ? "bg-violet-500 border-violet-500"
                               : "border-slate-300 hover:border-violet-400"
                           }`}
              >
                {task.done && (
                  <svg
                    className="w-3 h-3 text-white"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={3}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                )}
              </button>

              {/* Text */}
              <span
                className={`flex-1 text-sm transition-all
                  ${
                    task.done
                      ? "line-through text-slate-300"
                      : "text-slate-600"
                  }`}
              >
                {task.text}
              </span>

              {/* Delete */}
              <button
                onClick={() => removeTask(task.id)}
                className="opacity-0 group-hover:opacity-100 flex-shrink-0 w-6 h-6
                           flex items-center justify-center rounded-lg
                           text-slate-300 hover:text-red-400 hover:bg-red-50
                           transition-all"
                aria-label="削除"
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>
          ))}
        </div>

        {/* Footer actions */}
        {doneCount > 0 && (
          <div className="mt-4 flex justify-end">
            <button
              onClick={clearDone}
              className="text-xs text-slate-400 hover:text-red-400 transition-colors py-1 px-2 rounded-lg hover:bg-red-50"
            >
              完了済みを削除
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
