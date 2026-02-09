"use client";

import { useState } from "react";
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import KanbanColumn from "./KanbanColumn";
import KanbanCard from "./KanbanCard";
import { Spinner } from "@/components/ui";

interface Task {
  id: string;
  title: string;
  description: string | null;
  status: string;
  priority: string;
  dueDate: string | null;
  project: {
    id: string;
    name: string;
  };
  assignee: {
    name: string;
  } | null;
}

interface KanbanBoardProps {
  tasks: Task[];
  onTaskStatusChange: (taskId: string, newStatus: string) => Promise<void>;
  isUpdating?: boolean;
}

const columns = [
  {
    status: "TODO" as const,
    title: "To Do",
    color: "bg-slate-50 border-slate-200",
    textColor: "text-slate-700",
    countBg: "bg-slate-100",
  },
  {
    status: "IN_PROGRESS" as const,
    title: "In Progress",
    color: "bg-blue-50 border-blue-200",
    textColor: "text-blue-700",
    countBg: "bg-blue-100",
  },
  {
    status: "DONE" as const,
    title: "Done",
    color: "bg-green-50 border-green-200",
    textColor: "text-green-700",
    countBg: "bg-green-100",
  },
];

export default function KanbanBoard({
  tasks,
  onTaskStatusChange,
}: KanbanBoardProps) {
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
      // Disable dragging when updating
      disabled: isUpdating,
    })
  );

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    const task = tasks.find((t) => t.id === active.id);
    if (task) {
      setActiveTask(task);
    }
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveTask(null);

    if (!over) return;

    const taskId = active.id as string;
    const task = tasks.find((t) => t.id === taskId);
    
    if (!task) return;

    // Determine the target status
    // If dropped over a column (status), use that directly
    // If dropped over another task, find which column that task belongs to
    let newStatus: string;
    
    if (over.id === "TODO" || over.id === "IN_PROGRESS" || over.id === "DONE") {
      // Dropped directly on a column
      newStatus = over.id as string;
    } else {
      // Dropped on a task - find which column that task is in
      const targetTask = tasks.find((t) => t.id === over.id);
      if (!targetTask) return;
      newStatus = targetTask.status;
    }

    // Don't update if status hasn't changed
    if (task.status === newStatus) return;

    setIsUpdating(true);
    try {
      await onTaskStatusChange(taskId, newStatus);
    } catch (error) {
      console.error("Failed to update task status:", error);
    } finally {
      setIsUpdating(false);
    }
  };

  const getTasksByStatus = (status: string) => {
    return tasks.filter((task) => task.status === status);
  };

  return (
    <div className="relative">
      {/* Loading Overlay */}
      {isUpdating && (
        <div className="absolute inset-0 bg-white/70 backdrop-blur-sm z-50 flex items-center justify-center">
          <div className="bg-white rounded-lg shadow-lg px-8 py-6 flex flex-col items-center gap-4 border border-slate-200">
            <div className="relative">
              <Spinner size="lg" />
            </div>
            <div className="text-center">
              <p className="text-lg font-semibold text-slate-900">
                Updating Task Status
              </p>
              <p className="text-sm text-slate-600 mt-1">
                Please wait...
              </p>
            </div>
          </div>
        </div>
      )}

      <DndContext
        sensors={sensors}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className={`flex gap-4 overflow-x-auto pb-4 ${isUpdating ? 'pointer-events-none opacity-70' : ''}`}>
          {columns.map((column) => (
            <KanbanColumn
              key={column.status}
              status={column.status}
              title={column.title}
              tasks={getTasksByStatus(column.status)}
              color={column.color}
              textColor={column.textColor}
              countBg={column.countBg}
            />
          ))}
        </div>

        <DragOverlay>
          {activeTask ? (
            <div className="rotate-3 opacity-80">
              <KanbanCard task={activeTask} />
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>
    </div>
  );
}
