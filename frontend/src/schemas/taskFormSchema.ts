import { z } from "zod";

// The task form schema mirrors the backend DTO contract so create/edit
// validation fails before the API receives an invalid payload.
export const taskFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Title is required")
    .max(255, "Title must be 255 characters or less"),

  description: z.string().trim().optional(),

  status: z.enum(["TODO", "IN_PROGRESS", "DONE"], {
    message: "Status must be To Do, In Progress, or Done",
  }),
});

export type TaskFormValues = z.infer<typeof taskFormSchema>;
