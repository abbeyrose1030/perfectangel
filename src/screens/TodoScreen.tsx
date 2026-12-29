import { useEffect, useState, type FormEvent } from "react";
import { BackButton } from "../components/BackButton";

type Subtask = {
  id: string;
  title: string;
  done: boolean;
};

type Task = {
  id: string;
  title: string;
  done: boolean;
  subtasks: Subtask[];
};

const TODO_KEY = "perfect-angel-todos";

function readTodos(): Task[] {
  try {
    const raw = localStorage.getItem(TODO_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Task[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function TodoScreen({ onBack }: { onBack: () => void }) {
  const [tasks, setTasks] = useState<Task[]>(readTodos);
  const [draft, setDraft] = useState("");
  const [subDrafts, setSubDrafts] = useState<Record<string, string>>({});

  useEffect(() => {
    localStorage.setItem(TODO_KEY, JSON.stringify(tasks));
  }, [tasks]);

  const addTask = (event: FormEvent) => {
    event.preventDefault();
    const title = draft.trim();
    if (!title) return;
    setTasks((current) => [
      { id: String(Date.now()), title, done: false, subtasks: [] },
      ...current,
    ]);
    setDraft("");
  };

  const addSubtask = (taskId: string) => {
    const title = (subDrafts[taskId] ?? "").trim();
    if (!title) return;
    setTasks((current) =>
      current.map((task) =>
        task.id === taskId
          ? {
              ...task,
              subtasks: [...task.subtasks, { id: `${Date.now()}`, title, done: false }],
            }
          : task,
      ),
    );
    setSubDrafts((current) => ({ ...current, [taskId]: "" }));
  };

  return (
    <div className="inner-screen">
      <div className="inner-heading">
        <h1>To-do</h1>
      </div>
      <form className="capture-bar" onSubmit={addTask}>
        <label className="sr-only" htmlFor="todo-draft">
          New task
        </label>
        <input
          id="todo-draft"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="Add a task"
        />
        <button type="submit" className="hw-btn primary">
          Add
        </button>
      </form>
      <ul className="todo-list">
        {tasks.map((task) => (
          <li key={task.id} className="glass-card todo-card">
            <label className="todo-row">
              <input
                type="checkbox"
                checked={task.done}
                onChange={() =>
                  setTasks((current) =>
                    current.map((item) =>
                      item.id === task.id ? { ...item, done: !item.done } : item,
                    ),
                  )
                }
              />
              <span className={task.done ? "is-done" : ""}>{task.title}</span>
            </label>
            <ul className="subtask-list">
              {task.subtasks.map((subtask) => (
                <li key={subtask.id}>
                  <label className="todo-row is-sub">
                    <input
                      type="checkbox"
                      checked={subtask.done}
                      onChange={() =>
                        setTasks((current) =>
                          current.map((item) =>
                            item.id === task.id
                              ? {
                                  ...item,
                                  subtasks: item.subtasks.map((sub) =>
                                    sub.id === subtask.id ? { ...sub, done: !sub.done } : sub,
                                  ),
                                }
                              : item,
                          ),
                        )
                      }
                    />
                    <span className={subtask.done ? "is-done" : ""}>{subtask.title}</span>
                  </label>
                </li>
              ))}
            </ul>
            <form
              className="capture-bar subtask-bar"
              onSubmit={(event) => {
                event.preventDefault();
                addSubtask(task.id);
              }}
            >
              <label className="sr-only" htmlFor={`subtask-${task.id}`}>
                New subtask
              </label>
              <input
                id={`subtask-${task.id}`}
                value={subDrafts[task.id] ?? ""}
                onChange={(event) =>
                  setSubDrafts((current) => ({ ...current, [task.id]: event.target.value }))
                }
                placeholder="Add a smaller step"
              />
              <button type="submit" className="hw-btn">
                Add
              </button>
            </form>
          </li>
        ))}
      </ul>
      <BackButton onBack={onBack} />
    </div>
  );
}
