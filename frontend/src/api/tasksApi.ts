import axios from "axios";
import type {
  CreateTaskInput,
  Task,
  TaskStatus,
  UpdateTaskInput,
} from "../types/task";
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:3000",
  headers: {
    "Content-Type": "application/json",
  },
});

export const getTasks = async (status?: TaskStatus) => {
  const response = await api.get<Task[]>("/tasks", {
    params: status ? { status } : undefined,
  });
  return response.data;
};
export const createTask = async (input: CreateTaskInput) => {
  const response = await api.post<Task>("/tasks", input);
  return response.data;
};

export const updateTask = async (id: number, input: UpdateTaskInput) => {
  const response = await api.put<Task>(`/tasks/${id}`, input);
  return response.data;
};

export const deleteTask = async (id: number) => {
  const response = await api.delete(`/tasks/${id}`);
  return response.data;
};
