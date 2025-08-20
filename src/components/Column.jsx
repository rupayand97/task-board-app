import { useDroppable } from "@dnd-kit/core";
import {
  useSortable,
  SortableContext,
  verticalListSortingStrategy
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import TaskCard from "./TaskCard";

function SortableTask({ task, onDelete }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: task.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition
  };

  return (
    <div ref={setNodeRef} style={style}>
      <TaskCard
        task={task}
        attributes={attributes}
        listeners={listeners}
        isDragging={isDragging}
        onDelete={onDelete}
      />
    </div>
  );
}

export default function Column({
  columnId,
  title,
  tasks,
  onDeleteTask
}) {
  const { setNodeRef, isOver } = useDroppable({ id: columnId });

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-600">
          {title}
        </h3>
        <span className="text-xs text-slate-400">{tasks.length}</span>
      </div>

      <div
        ref={setNodeRef}
        className={`flex-1 min-h-[120px] rounded-lg p-2 overflow-y-auto scrollbar-thin ${
          isOver ? "bg-blue-50 outline-2 outline-blue-200" : "bg-slate-50"
        }`}
      >
        <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
          <div className="flex flex-col gap-3">
            {tasks.map((task) => (
              <SortableTask key={task.id} task={task} onDelete={onDeleteTask} />
            ))}
          </div>
        </SortableContext>
      </div>
    </div>
  );
}
