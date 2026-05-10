import { useEffect, useState } from "react";
import TaskFilter from "./components/TaskFilter";
import TaskForm from "./components/TaskForm";
import TaskList from "./components/TaskList";
import { useTaskStore } from "./stores/taskStore";
import { Toaster } from "react-hot-toast";
import type { Task } from "./types/task";

export default function App() {
  const fetchTasks = useTaskStore((state) => state.fetchTasks);
  const error = useTaskStore((state) => state.error);
  const isLoading = useTaskStore((state) => state.isLoading);
  // We use local state in App to track which task is currently being edited. This allows us to pass the selected task's data to the TaskForm component for editing, and to reset the form when editing is cancelled or completed.
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  useEffect(() => {
    // Load tasks once when the application starts so users see current backend data.
    fetchTasks();
  }, [fetchTasks]);

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 text-slate-900">
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            borderRadius: "8px",
            padding: "12px 16px",
            fontSize: "14px",
          },
          success: {
            iconTheme: {
              primary: "#16a34a",
              secondary: "#fff",
            },
            className: "bg-emerald-100 text-emerald-800 ring-emerald-200",
          },
          error: {
            iconTheme: {
              primary: "#dc2626",
              secondary: "#fff",
            },
            className: "bg-red-100 text-red-800 ring-red-200",
          },
        }}
      />
      <div className="mx-auto grid max-w-5xl gap-6">
        <header>
          <h1 className="text-3xl font-bold">Task Management</h1>
        </header>

        {error && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded border border-red-200 bg-red-50 p-3 text-red-700">
            <p>{error}</p>
            <button
              type="button"
              className="rounded border border-red-200 bg-white px-3 py-1.5 text-sm font-medium text-red-700 hover:bg-red-100 disabled:cursor-not-allowed disabled:bg-red-50 disabled:text-red-300"
              onClick={() => fetchTasks()}
              disabled={isLoading}
            >
              {isLoading ? "Retrying..." : "Retry"}
            </button>
          </div>
        )}

        {/* The TaskForm component is used for both creating new tasks and editing existing ones.
          We pass the currently selected task (if any) to the form,
          and provide a callback to clear the selection when editing is cancelled.
          This allows the form to reset to its default state for creating new tasks when not in edit mode.
          */}
        <TaskForm
          key={editingTask?.id ?? "create-task"}
          editingTask={editingTask}
          onCancelEdit={() => setEditingTask(null)}
        />
        <TaskFilter />
        {/* The TaskList component displays the list of tasks and allows users to select a task for editing. */}
        <TaskList
          editingTaskId={editingTask?.id}
          onEditTask={setEditingTask}
        />
      </div>
    </main>
  );
}
