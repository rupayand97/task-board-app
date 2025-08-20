export default function TaskCard({ task, attributes, listeners, isDragging, onDelete }) {
  return (
    <div
      className={`bg-white rounded-lg shadow p-3 border cursor-grab active:cursor-grabbing ${
        isDragging ? "ring-2 ring-blue-400" : ""
      }`}
      {...attributes}
      {...listeners}
    >
      <div className="flex justify-between items-start gap-2">
        <h4 className="font-semibold text-slate-800">{task.title}</h4>
        {onDelete && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete(task.id);
            }}
            className="text-slate-400 hover:text-red-500 transition text-sm"
            aria-label="Delete task"
            title="Delete"
          >
            ✕
          </button>
        )}
      </div>
      {task.description ? (
        <p className="text-sm text-slate-600 mt-1 whitespace-pre-wrap">
          {task.description}
        </p>
      ) : null}
    </div>
  );
}
