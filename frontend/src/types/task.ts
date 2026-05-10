export type TaskStatus = "TODO" | "IN_PROGRESS" | "DONE";

export type Task = {
  id: number;
  title: string;
  description: string | null;
  status: TaskStatus;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string | null;
};

export type CreateTaskInput = {
  title: string;
  description?: string;
  status?: TaskStatus;
};

export type UpdateTaskInput = {
  title: string;
  description?: string;
  status: TaskStatus;
};

export type QueryTaskInput = {
  status?: TaskStatus;
};

export const taskStatusLabels: Record<TaskStatus, string> = {
  TODO: "To Do",
  IN_PROGRESS: "In Progress",
  DONE: "Done",
};

export const taskStatusBadgeStyles: Record<TaskStatus, string> = {
  TODO: "bg-slate-300 text-slate-700 ring-slate-200",
  IN_PROGRESS: "bg-amber-100 text-amber-800 ring-amber-200",
  DONE: "bg-emerald-100 text-emerald-800 ring-emerald-200",
};
