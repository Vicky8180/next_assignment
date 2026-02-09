"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useAppSelector } from "@/store/hooks";
import {
  Card,
  CardContent,
  Badge,
  Button,
  Select,
  Spinner,
} from "@/components/ui";
import {
  PlusIcon,
  FunnelIcon,
  Squares2X2Icon,
  ViewColumnsIcon,
} from "@heroicons/react/24/outline";
import KanbanBoard from "@/components/features/tasks/KanbanBoard";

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

export default function TasksPage() {
  const searchParams = useSearchParams();
  const { token } = useAppSelector((state) => state.auth);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [viewMode, setViewMode] = useState<"grid" | "kanban">("grid");
  const [filters, setFilters] = useState({
    status: searchParams.get("status") || "",
    priority: searchParams.get("priority") || "",
    projectId: searchParams.get("projectId") || "",
  });

  useEffect(() => {
    fetchTasks();
  }, [filters]);

  const fetchTasks = async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.status) params.append("status", filters.status);
      if (filters.priority) params.append("priority", filters.priority);
      if (filters.projectId) params.append("projectId", filters.projectId);

      const response = await fetch(`/api/tasks?${params.toString()}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const data = await response.json();
        setTasks(data.data);
      }
    } catch (error) {
      console.error("Failed to fetch tasks:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusVariant = (status: string) => {
    switch (status) {
      case "DONE":
        return "success";
      case "IN_PROGRESS":
        return "info";
      case "TODO":
        return "gray";
      default:
        return "default";
    }
  };

  const getPriorityVariant = (priority: string) => {
    switch (priority) {
      case "HIGH":
        return "danger";
      case "MEDIUM":
        return "warning";
      case "LOW":
        return "success";
      default:
        return "default";
    }
  };

  const handleTaskStatusChange = async (taskId: string, newStatus: string) => {
    try {
      const response = await fetch(`/api/tasks/${taskId}`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (response.ok) {
        // Refresh tasks to get updated data
        await fetchTasks();
      } else {
        throw new Error("Failed to update task status");
      }
    } catch (error) {
      console.error("Failed to update task status:", error);
      throw error;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Tasks</h1>
          <p className="text-slate-600 mt-1">Manage your tasks and assignments</p>
        </div>
        <div className="flex items-center gap-3">
          {/* View Toggle */}
          <div className="flex items-center gap-1 bg-slate-100 rounded-lg p-1">
            <button
              onClick={() => setViewMode("grid")}
              className={`p-2 rounded transition-colors ${
                viewMode === "grid"
                  ? "bg-white shadow-sm text-slate-900"
                  : "hover:bg-slate-200 text-slate-600"
              }`}
              title="Grid View"
            >
              <Squares2X2Icon className="h-5 w-5" />
            </button>
            <button
              onClick={() => setViewMode("kanban")}
              className={`p-2 rounded transition-colors ${
                viewMode === "kanban"
                  ? "bg-white shadow-sm text-slate-900"
                  : "hover:bg-slate-200 text-slate-600"
              }`}
              title="Kanban View"
            >
              <ViewColumnsIcon className="h-5 w-5" />
            </button>
          </div>
          <Link href="/dashboard/tasks/new">
            <Button variant="primary">
              <PlusIcon className="h-5 w-5 mr-2" />
              New Task
            </Button>
          </Link>
        </div>
      </div>

      {/* Filters - Only show in grid view */}
      {viewMode === "grid" && (
        <Card>
          <CardContent className="flex flex-wrap gap-4">
            <div className="flex items-center space-x-2">
              <FunnelIcon className="h-5 w-5 text-slate-400" />
              <span className="text-sm font-medium text-slate-700">
                Filters:
              </span>
            </div>
            <Select
              value={filters.status}
              onChange={(e) =>
                setFilters({ ...filters, status: e.target.value })
              }
              options={[
                { value: "", label: "All Statuses" },
                { value: "TODO", label: "To Do" },
                { value: "IN_PROGRESS", label: "In Progress" },
                { value: "DONE", label: "Done" },
              ]}
            />
            <Select
              value={filters.priority}
              onChange={(e) =>
                setFilters({ ...filters, priority: e.target.value })
              }
              options={[
                { value: "", label: "All Priorities" },
                { value: "LOW", label: "Low" },
                { value: "MEDIUM", label: "Medium" },
                { value: "HIGH", label: "High" },
              ]}
            />
            {filters.status || filters.priority ? (
              <Button
                variant="ghost"
                size="sm"
                onClick={() =>
                  setFilters({ status: "", priority: "", projectId: "" })
                }
              >
                Clear Filters
              </Button>
            ) : null}
          </CardContent>
        </Card>
      )}

      {/* Tasks List */}
      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <Spinner size="lg" />
        </div>
      ) : tasks.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <h3 className="text-lg font-medium text-slate-900 mb-2">
              No tasks found
            </h3>
            <p className="text-slate-600 mb-6">
              Create a new task to get started
            </p>
            <Link href="/dashboard/tasks/new">
              <Button variant="primary">
                <PlusIcon className="h-5 w-5 mr-2" />
                Create Task
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : viewMode === "kanban" ? (
        <KanbanBoard tasks={tasks} onTaskStatusChange={handleTaskStatusChange} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {tasks.map((task) => (
            <Link key={task.id} href={`/dashboard/tasks/${task.id}`}>
              <Card hover className="h-full cursor-pointer">
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-start justify-between">
                      <h3 className="font-semibold text-slate-900 line-clamp-2">
                        {task.title}
                      </h3>
                      <Badge
                        variant={getPriorityVariant(task.priority)}
                        size="sm"
                      >
                        {task.priority}
                      </Badge>
                    </div>

                    {task.description && (
                      <p className="text-sm text-slate-600 line-clamp-2">
                        {task.description}
                      </p>
                    )}

                    <div className="flex items-center justify-between">
                      <Badge variant={getStatusVariant(task.status)} size="sm">
                        {task.status.replace("_", " ")}
                      </Badge>
                      <span className="text-xs text-slate-500">
                        {task.project.name}
                      </span>
                    </div>

                    {task.assignee && (
                      <div className="flex items-center text-xs text-slate-500">
                        <span>Assigned to: {task.assignee.name}</span>
                      </div>
                    )}

                    {task.dueDate && (
                      <div className="text-xs text-slate-500">
                        Due: {new Date(task.dueDate).toLocaleDateString()}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
