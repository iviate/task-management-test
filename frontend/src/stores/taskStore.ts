import { create } from "zustand";
import type {
  Task,
  CreateTaskInput,
  TaskStatus,
  UpdateTaskInput,
} from "../types/task";
import { getTasks, createTask, updateTask, deleteTask } from "../api/tasksApi";
import { AxiosError } from "axios";

type TaskState = {
  tasks: Task[]; // All tasks fetched from the server
  filterStatus?: TaskStatus; // Current filter status, undefined means no filter (show all)
  isLoading: boolean; // Indicates if tasks are being fetched
  isSubmitting: boolean; // Indicates if a task is being created, updated, or deleted
  error?: string; // Error message if any API call fails
  fetchTasks: (status?: TaskStatus) => Promise<void>; // Fetch tasks from the server, optionally filtered by status
  addTask: (input: CreateTaskInput) => Promise<boolean>; // Create a new task and refresh the task list
  updateTask: (id: number, input: UpdateTaskInput) => Promise<boolean>; // Update a task's title and/or description and refresh the task list
  removeTask: (id: number) => Promise<boolean>; // Soft delete a task and refresh the task list
  changeTaskStatus: (id: number, status: TaskStatus) => Promise<boolean>; // Change the status of a task and refresh the task list
  setFilterStatus: (status?: TaskStatus) => Promise<void>; // Set the current filter status and refresh the task list
  cleanError: () => void; // Clear any existing error messages
};

// API calls can fail with Axios responses, network failures, or plain errors.
// Keeping message extraction here gives every UI action a consistent, readable error.
const getErrorMessage = (error: unknown) => {
  if (error instanceof AxiosError) {
    const responseMessage = error.response?.data?.message;

    if (Array.isArray(responseMessage)) {
      return responseMessage.join(", ");
    }

    if (typeof responseMessage === "string") {
      return responseMessage;
    }

    return error.message || "Request failed";
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "Something went wrong";
};

export const useTaskStore = create<TaskState>((set, get) => ({
  tasks: [],
  isLoading: false,
  isSubmitting: false,
  error: undefined,

  async fetchTasks() {
    set({ isLoading: true, error: undefined });
    try {
      const tasks = await getTasks(get().filterStatus);
      set({ tasks });
    } catch (error) {
      set({ error: getErrorMessage(error) });
    } finally {
      set({ isLoading: false });
    }
  },

  async addTask(input: CreateTaskInput) {
    set({ isSubmitting: true, error: undefined });
    try {
      await createTask(input);
      await get().fetchTasks();
      return true;
    } catch (error) {
      set({ error: getErrorMessage(error) });
      return false;
    } finally {
      set({ isSubmitting: false });
    }
  },

  // Change the status of a task by its ID and refresh the task list
  async changeTaskStatus(id: number, status: TaskStatus) {
    set({ isSubmitting: true, error: undefined });

    try {
      // We first find the current task in the state by its ID to get its existing title and description,
      const currentTask = get().tasks.find((task) => task.id === id);

      // If the task is not found, we set an error message and return false to indicate failure
      if (!currentTask) {
        set({ error: "Task not found" });
        return false;
      }

      // We then call the updateTask API function to update the task's status while keeping its title and description unchanged.
      await updateTask(id, {
        title: currentTask.title,
        description: currentTask.description ?? undefined,
        status,
      });

      await get().fetchTasks();
      return true;
    } catch (error) {
      set({ error: getErrorMessage(error) });
      return false;
    } finally {
      set({ isSubmitting: false });
    }
  },

  // Update a task's title and/or description by its ID and refresh the task list
  async updateTask(id: number, input: UpdateTaskInput) {
    set({ isSubmitting: true, error: undefined });

    try {
      await updateTask(id, input);
      await get().fetchTasks();
      return true;
    } catch (error) {
      set({ error: getErrorMessage(error) });
      return false;
    } finally {
      set({ isSubmitting: false });
    }
  },

  // Soft delete a task by its ID and refresh the task list
  async removeTask(id: number) {
    set({ isSubmitting: true, error: undefined });
    try {
      await deleteTask(id);
      await get().fetchTasks();
      return true;
    } catch (error) {
      set({ error: getErrorMessage(error) });
      return false;
    } finally {
      set({ isSubmitting: false });
    }
  },

  async setFilterStatus(status: TaskStatus | undefined) {
    set({ filterStatus: status });
    await get().fetchTasks();
  },

  cleanError() {
    set({ error: undefined });
  },
}));
