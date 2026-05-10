import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTaskStore } from "../stores/taskStore";
import type { Task, TaskStatus } from "../types/task";
import toast from "react-hot-toast";
import { taskFormSchema, type TaskFormValues } from "../schemas/taskFormSchema";

type TaskFormProps = {
  editingTask?: Task | null;
  onCancelEdit?: () => void;
};

const defaultStatus: TaskStatus = "TODO";

const TaskForm = ({ editingTask, onCancelEdit }: TaskFormProps) => {
  const addTask = useTaskStore((state) => state.addTask);
  const updateTask = useTaskStore((state) => state.updateTask);
  const isSubmitting = useTaskStore((state) => state.isSubmitting);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<TaskFormValues>({
    resolver: zodResolver(taskFormSchema),
    defaultValues: {
      title: editingTask?.title ?? "",
      description: editingTask?.description ?? "",
      status: editingTask?.status ?? defaultStatus,
    },
  });

  const isEditMode = Boolean(editingTask);

  const resetForm = () => {
    reset({
      title: "",
      description: "",
      status: "TODO",
    });
  };

  const onSubmit = async (values: TaskFormValues) => {
    const description = values.description?.trim() || undefined;

    if (editingTask) {
      const isSuccess = await updateTask(editingTask.id, {
        title: values.title,
        description,
        status: values.status,
      });

      if (isSuccess) {
        toast.success("Task updated successfully");
        resetForm();
        onCancelEdit?.();
      } else {
        toast.error("Failed to update task");
      }

      return;
    }

    const isSuccess = await addTask({
      title: values.title,
      description,
      status: values.status,
    });

    if (isSuccess) {
      toast.success("Task created successfully");
      resetForm();
    } else {
      toast.error("Failed to create task");
    }
  };

  const handleCancelEdit = () => {
    resetForm();
    onCancelEdit?.();
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="grid gap-4 rounded border bg-amber-50 p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-semibold">
            {isEditMode ? "Edit Task" : "Create Task"}
          </h2>
        </div>

        {isEditMode && (
          <button
            type="button"
            className="h-9 rounded border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
            onClick={handleCancelEdit}
            disabled={isSubmitting}
          >
            Cancel
          </button>
        )}
      </div>

      <div>
        <label
          htmlFor="title"
          className="block text-sm font-medium text-gray-700"
        >
          Title
        </label>
        <input
          id="title"
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-amber-500 focus:ring-amber-500 sm:text-sm px-3 py-2"
          placeholder="Enter task title"
          aria-invalid={Boolean(errors.title)}
          maxLength={255}
          {...register("title")}
        />
        {errors.title && (
          <p className="mt-1 text-sm text-red-600">{errors.title.message}</p>
        )}
      </div>

      <div>
        <label
          htmlFor="description"
          className="block text-sm font-medium text-gray-700 "
        >
          Description
        </label>
        <textarea
          id="description"
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-amber-500 focus:ring-amber-500 sm:text-sm px-3 py-2"
          placeholder="Enter task description (optional)"
          aria-invalid={Boolean(errors.description)}
          {...register("description")}
        />
        {errors.description && (
          <p className="mt-1 text-sm text-red-600">
            {errors.description.message}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="status"
          className="block text-sm font-medium text-gray-700"
        >
          Status
        </label>
        <select
          id="status"
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-amber-500 focus:ring-amber-500 sm:text-sm px-3 py-2"
          aria-invalid={Boolean(errors.status)}
          {...register("status")}
        >
          <option value="TODO">To Do</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="DONE">Done</option>
        </select>
        {errors.status && (
          <p className="mt-1 text-sm text-red-600">{errors.status.message}</p>
        )}
      </div>
      <button
        type="submit"
        className="inline-flex w-full justify-center rounded-md border border-transparent bg-amber-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-amber-700 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:bg-gray-400"
        disabled={isSubmitting}
      >
        {isSubmitting
          ? isEditMode
            ? "Updating..."
            : "Adding..."
          : isEditMode
            ? "Update Task"
            : "Add Task"}
      </button>
    </form>
  );
};

export default TaskForm;
