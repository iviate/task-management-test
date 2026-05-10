import type { TaskStatus } from "../types/task.ts";
import { taskStatusBadgeStyles, taskStatusLabels } from "../types/task";

type Props = {
  status: TaskStatus;
};

const TaskStatusBadge = ({ status }: Props) => {
  return (
    <span
      className={`inline-flex rounded px-2 py-1 text-xs font-medium ring-1 ${taskStatusBadgeStyles[status]}`}
    >
      {taskStatusLabels[status]}
    </span>
  );
};

export default TaskStatusBadge;
