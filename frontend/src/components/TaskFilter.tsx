import { useTaskStore } from "../stores/taskStore";
import { taskStatusBadgeStyles, type TaskStatus } from "../types/task";

const filters: Array<{ label: string; value?: TaskStatus }> = [
  { label: "All", value: undefined },
  { label: "To Do", value: "TODO" },
  { label: "In Progress", value: "IN_PROGRESS" },
  { label: "Done", value: "DONE" },
];

const TaskFilter = () => {
  const filterStatus = useTaskStore((state) => state.filterStatus);
  const setFilterStatus = useTaskStore((state) => state.setFilterStatus);

  return (
    <div className="flex flex-wrap gap-2">
      {filters.map((filter) => {
        const isActive = filterStatus === filter.value;
        const activeStatusStyle = filter.value
          ? taskStatusBadgeStyles[filter.value]
          : "border-slate-900 bg-slate-900 text-white";

        return (
          <button
            key={filter.label}
            type="button"
            onClick={() => setFilterStatus(filter.value)}
            className={`rounded border px-3 py-2 text-sm font-medium ring-1 ${
              isActive
                ? activeStatusStyle
                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            {filter.label}
          </button>
        );
      })}
    </div>
  );
};

export default TaskFilter;
