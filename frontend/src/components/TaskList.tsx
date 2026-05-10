import type { Task, TaskStatus } from "../types/task";
import { taskStatusLabels } from "../types/task";
import TaskStatusBadge from "./TaskStatusBadge";
import { useTaskStore } from "../stores/taskStore";
import { showConfirmDialog } from "../utils/confirmDialog";
import toast from "react-hot-toast";

const statuses: TaskStatus[] = ["TODO", "IN_PROGRESS", "DONE"];

type TaskListProps = {
  editingTaskId?: number;
  onEditTask: (task: Task) => void;
};

const TaskList = ({ editingTaskId, onEditTask }: TaskListProps) => {
  const tasks = useTaskStore((state) => state.tasks);
  const isLoading = useTaskStore((state) => state.isLoading);
  const isSubmitting = useTaskStore((state) => state.isSubmitting);
  const changeTaskStatus = useTaskStore((state) => state.changeTaskStatus);
  const removeTask = useTaskStore((state) => state.removeTask);

  if (isLoading) {
    return (
      <p className="rounded border bg-white p-4 text-slate-600">
        Loading tasks...
      </p>
    );
  }

  if (tasks.length === 0) {
    return (
      <p className="rounded border bg-white p-4 text-slate-600">
        No tasks found.
      </p>
    );
  }
  return (
    <section className="overflow-hidden rounded border bg-amber-50 p-4">
      {tasks.map((task) => {
        const isEditingTask = editingTaskId === task.id;

        return (
          <article
            key={task.id}
            className="grid min-w-0 gap-3 border-b p-4 last:border-b-0 md:grid-cols-[minmax(0,1fr)_180px_176px] md:items-start"
          >
            <div className="min-w-0">
              <div className="flex min-w-0 flex-wrap items-center gap-2">
                <h2 className="min-w-0 break-words font-semibold [overflow-wrap:anywhere]">
                  {task.title}
                </h2>
                <TaskStatusBadge status={task.status} />
              </div>

              {task.description && (
                <p className="mt-1 min-w-0 break-words text-sm text-slate-600 [overflow-wrap:anywhere]">
                  {task.description}
                </p>
              )}

              <p className="mt-2 text-xs text-slate-400">
                Created {new Date(task.createdAt).toLocaleString()}
              </p>
            </div>

            <select
              className="h-10 w-full rounded border px-3 text-sm outline-none focus:border-slate-900 disabled:cursor-not-allowed disabled:bg-slate-100"
              value={task.status}
              disabled={isSubmitting}
              onChange={async (event) => {
                const selectElement = event.currentTarget;
                const newStatus = selectElement.value as TaskStatus;

                if (newStatus === task.status) {
                  return;
                }

                const isConfirmed = await showConfirmDialog({
                  title: "Change task status?",
                  text: `Update status to ${taskStatusLabels[newStatus]}?`,
                  confirmButtonText: "Change",
                });

                if (!isConfirmed) {
                  selectElement.value = task.status;
                  return;
                }

                const isSuccess = await changeTaskStatus(task.id, newStatus);

                if (isSuccess) {
                  toast.success("Task status updated successfully");
                } else {
                  selectElement.value = task.status;
                  toast.error("Failed to update task status");
                }
              }}
            >
              {statuses.map((status) => (
                <option key={status} value={status}>
                  {taskStatusLabels[status]}
                </option>
              ))}
            </select>

            <div className="grid w-full grid-cols-2 gap-2">
              <button
                type="button"
                className="h-10 rounded border border-amber-200 bg-white px-3 text-sm font-medium text-amber-700 hover:bg-amber-50 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
                onClick={() => onEditTask(task)}
                disabled={isSubmitting}
              >
                Edit
              </button>

              <button
                type="button"
                className="h-10 rounded border border-red-200 bg-white px-3 text-sm font-medium text-red-700 hover:bg-red-50 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
                disabled={isSubmitting || isEditingTask}
                title={
                  isEditingTask
                    ? "Finish or cancel editing before deleting this task"
                    : undefined
                }
                onClick={async () => {
                  const isConfirmed = await showConfirmDialog({
                    title: "Delete this task?",
                    confirmButtonText: "Delete",
                  });

                  if (!isConfirmed) {
                    return;
                  }

                  const isSuccess = await removeTask(task.id);

                  if (isSuccess) {
                    toast.success("Task deleted successfully");
                  } else {
                    toast.error("Failed to delete task");
                  }
                }}
              >
                Delete
              </button>
            </div>
          </article>
        );
      })}
    </section>
  );
};

export default TaskList;
