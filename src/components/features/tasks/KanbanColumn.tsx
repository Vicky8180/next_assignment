"use client";

import { useDroppable } from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import KanbanCard from "./KanbanCard";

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

interface KanbanColumnProps {
  status: "TODO" | "IN_PROGRESS" | "DONE";
  title: string;
  tasks: Task[];
  color: string;
  textColor: string;
  countBg: string;
}

const statusSymbol: Record<string, string> = {
  TODO: "○",
  IN_PROGRESS: "◐",
  DONE: "●",
};

export default function KanbanColumn({
  status,
  title,
  tasks,
  color,
  textColor,
  countBg,
}: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({
    id: status,
  });

  return (
    <div className="flex flex-col h-full min-w-[280px] max-w-[350px] flex-1">
      <div
        className={`rounded-t-xl border-t border-x px-4 py-3 ${color} ${textColor} flex items-center justify-between`}
      >
        <div className="flex items-center gap-2">
          <span className="text-lg">{statusSymbol[status]}</span>
          <h3 className="font-semibold text-sm">{title}</h3>
        </div>
        <span className={`${countBg} rounded-full px-2.5 py-0.5 text-xs font-semibold`}>
          {tasks.length}
        </span>
      </div>

      <div
        ref={setNodeRef}
        className={`flex-1 bg-white border border-slate-200 rounded-b-xl p-3 transition-all overflow-y-auto ${
          isOver ? "bg-blue-50 ring-2 ring-blue-400 shadow-lg" : ""
        }`}
        style={{ minHeight: "400px" }}
      >
        <SortableContext
          items={tasks.map((task) => task.id)}
          strategy={verticalListSortingStrategy}
        >
          {tasks.length === 0 ? (
            <div className="flex items-center justify-center h-32 text-slate-400 text-sm">
              No tasks
            </div>
          ) : (
            <div className="space-y-3">
              {tasks.map((task) => <KanbanCard key={task.id} task={task} />)}
            </div>
          )}
        </SortableContext>
      </div>
    </div>
  );
}
