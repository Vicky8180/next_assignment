"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import Link from "next/link";
import { Card, CardContent, Badge } from "@/components/ui";
import { ClockIcon, UserIcon } from "@heroicons/react/24/outline";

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

interface KanbanCardProps {
  task: Task;
}

const priorityColors = {
  LOW: "bg-green-100 text-green-700 border-green-200",
  MEDIUM: "bg-amber-100 text-amber-700 border-amber-200",
  HIGH: "bg-red-100 text-red-700 border-red-200",
};

export default function KanbanCard({ task }: KanbanCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className="mb-3"
    >
      <Link href={`/dashboard/tasks/${task.id}`}>
        <Card hover className="cursor-pointer bg-white border-slate-200 shadow-sm hover:shadow-md transition-shadow">
          <CardContent className="p-4">
            <div className="flex items-start justify-between gap-2 mb-2">
              <h3 className="font-semibold text-sm line-clamp-2 text-slate-900">
                {task.title}
              </h3>
              <Badge
                className={`text-xs font-medium border ${
                  priorityColors[task.priority as keyof typeof priorityColors]
                }`}
              >
                {task.priority}
              </Badge>
            </div>

            {task.description && (
              <p className="text-sm text-slate-600 mb-3 line-clamp-2">
                {task.description}
              </p>
            )}

            <div className="flex flex-col gap-2 text-xs text-slate-500">
              <div className="flex items-center gap-1">
                <span className="font-medium text-slate-700">
                  {task.project.name}
                </span>
              </div>

              {task.assignee && (
                <div className="flex items-center gap-1">
                  <UserIcon className="w-3.5 h-3.5" />
                  <span>{task.assignee.name}</span>
                </div>
              )}

              {task.dueDate && (
                <div className="flex items-center gap-1">
                  <ClockIcon className="w-3.5 h-3.5" />
                  <span>
                    {new Date(task.dueDate).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                    })}
                  </span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </Link>
    </div>
  );
}
