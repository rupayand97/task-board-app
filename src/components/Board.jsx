import { DndContext, closestCorners, PointerSensor, useSensor, useSensors, DragOverlay } from "@dnd-kit/core";
import { arrayMove } from "@dnd-kit/sortable";
import { useMemo, useState } from "react";
import { nanoid } from "nanoid";
import Column from "./Column";
import AddTaskForm from "./AddTaskForm";
import TaskCard from "./TaskCard";
import { COLUMNS, STORAGE_KEY } from "../utils/constants";
import { useLocalStorage } from "../hooks/useLocalStorage";

const initialState = {
  todo: [],
  inprogress: [],
  done: []
};

export default function Board() {
  const [board, setBoard] = useLocalStorage(STORAGE_KEY, initialState);
  const [activeTask, setActiveTask] = useState(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  const allTasks = useMemo(
    () => [...board.todo, ...board.inprogress, ...board.done],
    [board]
  );

  const findTaskById = (id) => allTasks.find((t) => t.id === id);

  const handleAddTask = ({ title, description }) => {
    const newTask = { id: nanoid(), title, description };
    setBoard((prev) => ({ ...prev, todo: [newTask, ...prev.todo] }));
  };

  const handleDeleteTask = (taskId) => {
    setBoard((prev) => ({
      todo: prev.todo.filter((t) => t.id !== taskId),
      inprogress: prev.inprogress.filter((t) => t.id !== taskId),
      done: prev.done.filter((t) => t.id !== taskId)
    }));
  };

  function handleDragStart(event) {
    const { active } = event;
    const task = findTaskById(active.id);
    setActiveTask(task || null);
  }

  function handleDragOver(event) {
    const { active, over } = event;
    if (!over) return;

    const activeId = active.id;
    const overId = over.id;

    const fromColumnId = getContainerId(activeId);
    const toColumnId = getContainerId(overId);

    if (!fromColumnId || !toColumnId) return;
    if (fromColumnId === toColumnId) return;

    const fromTasks = board[fromColumnId];
    const toTasks = board[toColumnId];

    const activeIndex = fromTasks.findIndex((t) => t.id === activeId);

    const newFrom = [...fromTasks];
    const [moved] = newFrom.splice(activeIndex, 1);

    const overIndex = toTasks.findIndex((t) => t.id === overId);
    const insertAt = overIndex >= 0 ? overIndex : toTasks.length;

    const newTo = [...toTasks];
    newTo.splice(insertAt, 0, moved);

    setBoard((prev) => ({
      ...prev,
      [fromColumnId]: newFrom,
      [toColumnId]: newTo
    }));
  }

  function handleDragEnd(event) {
    const { active, over } = event;
    setActiveTask(null);
    if (!over) return;

    const activeId = active.id;
    const overId = over.id;

    const fromColumnId = getContainerId(activeId);
    const toColumnId = getContainerId(overId);

    if (!fromColumnId || !toColumnId) return;

    if (fromColumnId === toColumnId) {
      const tasks = board[fromColumnId];
      const oldIndex = tasks.findIndex((t) => t.id === activeId);
      const newIndex = tasks.findIndex((t) => t.id === overId);
      if (oldIndex !== newIndex && newIndex !== -1) {
        setBoard((prev) => ({
          ...prev,
          [fromColumnId]: arrayMove(prev[fromColumnId], oldIndex, newIndex)
        }));
      }
    }
  }

  function getContainerId(id) {
    if (board[id]) return id;
    for (const key of Object.keys(board)) {
      if (board[key].some((t) => t.id === id)) return key;
    }
    return null;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <header className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Task Board Application</h1>
        <p className="text-slate-500">Organize your tasks</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
        <div className="flex flex-col gap-4">
          <AddTaskForm onAdd={handleAddTask} />
          <DndContext
            sensors={sensors}
            collisionDetection={closestCorners}
            onDragStart={handleDragStart}
            onDragOver={handleDragOver}
            onDragEnd={handleDragEnd}
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 md:col-span-3">
              {COLUMNS.map((col) => (
                <Column
                  key={col.id}
                  columnId={col.id}
                  title={col.title}
                  tasks={board[col.id]}
                  onDeleteTask={handleDeleteTask}
                />
              ))}
            </div>

            <DragOverlay>
              {activeTask ? (
                <div className="w-72">
                  <TaskCard task={activeTask} />
                </div>
              ) : null}
            </DragOverlay>
          </DndContext>
        </div>
      </div>
    </div>
  );
}
