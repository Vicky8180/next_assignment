"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { useAppSelector } from "@/store/hooks";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Badge,
  Button,
  Spinner,
} from "@/components/ui";
import {
  ArrowLeftIcon,
  PencilIcon,
  TrashIcon,
  CalendarIcon,
  UserIcon,
} from "@heroicons/react/24/outline";

interface Task {
  id: string;
  title: string;
  description: string | null;
  status: "TODO" | "IN_PROGRESS" | "DONE";
  priority: "LOW" | "MEDIUM" | "HIGH";
  dueDate: string | null;
  createdAt: string;
  updatedAt: string;
  project: {
    id: string;
    name: string;
  };
  assignee?: {
    id: string;
    name: string;
    email: string;
  } | null;
  creator: {
    id: string;
    name: string;
    email: string;
  };
}

const statusColors = {
  TODO: "gray",
  IN_PROGRESS: "info",
  DONE: "success",
} as const;

const priorityColors = {
  LOW: "success",
  MEDIUM: "warning",
  HIGH: "danger",
} as const;

const statusLabels = {
  TODO: "To Do",
  IN_PROGRESS: "In Progress",
  DONE: "Done",
};

const priorityLabels = {
  LOW: "Low",
  MEDIUM: "Medium",
  HIGH: "High",
};

export default function TaskDetailPage() {
  const router = useRouter();
  const params = useParams();
  const taskId = params.id as string;
  const { token, user } = useAppSelector((state) => state.auth);
  const [task, setTask] = useState<Task | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchTask();
  }, [taskId]);

  const fetchTask = async () => {
    try {
      setIsLoading(true);
      const response = await fetch(`/api/tasks/${taskId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const data = await response.json();
        setTask(data.data);
      } else {
        setError("Failed to load task");
      }
    } catch (error) {
      console.error("Failed to fetch task:", error);
      setError("An error occurred while loading the task");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this task?")) return;

    setIsDeleting(true);
    try {
      const response = await fetch(`/api/tasks/${taskId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        router.push("/dashboard/tasks");
      } else {
        const data = await response.json();
        setError(data.error || "Failed to delete task");
      }
    } catch (error) {
      console.error("Failed to delete task:", error);
      setError("An error occurred while deleting the task");
    } finally {
      setIsDeleting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <Spinner size="lg" />
      </div>
    );
  }

  if (error || !task) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center space-x-4">
          <Link href="/dashboard/tasks">
            <Button variant="ghost" size="sm">
              <ArrowLeftIcon className="h-5 w-5" />
            </Button>
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">Task Not Found</h1>
        </div>
        <Card>
          <CardContent>
            <p className="text-gray-600">{error || "Task not found"}</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const canEdit = user?.role === "ADMIN" || task.creator.id === user?.id;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link href="/dashboard/tasks">
            <Button variant="ghost" size="sm">
              <ArrowLeftIcon className="h-5 w-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{task.title}</h1>
            <p className="text-gray-600 mt-1">
              Task in{" "}
              <Link
                href={`/dashboard/projects/${task.project.id}`}
                className="text-blue-600 hover:underline"
              >
                {task.project.name}
              </Link>
            </p>
          </div>
        </div>

        {canEdit && (
          <div className="flex space-x-2">
            <Link href={`/dashboard/tasks/${taskId}/edit`}>
              <Button variant="outline" size="sm">
                <PencilIcon className="h-4 w-4 mr-2" />
                Edit
              </Button>
            </Link>
            <Button
              variant="outline"
              size="sm"
              onClick={handleDelete}
              isLoading={isDeleting}
              className="text-red-600 hover:bg-red-50"
            >
              <TrashIcon className="h-4 w-4 mr-2" />
              Delete
            </Button>
          </div>
        )}
      </div>

      {/* Task Details */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Description</CardTitle>
            </CardHeader>
            <CardContent>
              {task.description ? (
                <p className="text-gray-700 whitespace-pre-wrap">
                  {task.description}
                </p>
              ) : (
                <p className="text-gray-400 italic">No description provided</p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Status & Priority */}
          <Card>
            <CardHeader>
              <CardTitle>Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-2">
                  Status
                </label>
                <Badge variant={statusColors[task.status]}>
                  {statusLabels[task.status]}
                </Badge>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 block mb-2">
                  Priority
                </label>
                <Badge variant={priorityColors[task.priority]}>
                  {priorityLabels[task.priority]}
                </Badge>
              </div>

              {task.dueDate && (
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-2">
                    <CalendarIcon className="h-4 w-4 inline mr-1" />
                    Due Date
                  </label>
                  <p className="text-gray-900">
                    {new Date(task.dueDate).toLocaleDateString()}
                  </p>
                </div>
              )}

              {task.assignee && (
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-2">
                    <UserIcon className="h-4 w-4 inline mr-1" />
                    Assignee
                  </label>
                  <p className="text-gray-900">{task.assignee.name}</p>
                  <p className="text-sm text-gray-500">{task.assignee.email}</p>
                </div>
              )}

              <div>
                <label className="text-sm font-medium text-gray-700 block mb-2">
                  <UserIcon className="h-4 w-4 inline mr-1" />
                  Created By
                </label>
                <p className="text-gray-900">{task.creator.name}</p>
                <p className="text-sm text-gray-500">{task.creator.email}</p>
              </div>
            </CardContent>
          </Card>

          {/* Timestamps */}
          <Card>
            <CardHeader>
              <CardTitle>Timeline</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div>
                <label className="text-sm font-medium text-gray-700 block">
                  Created
                </label>
                <p className="text-sm text-gray-600">
                  {new Date(task.createdAt).toLocaleString()}
                </p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 block">
                  Last Updated
                </label>
                <p className="text-sm text-gray-600">
                  {new Date(task.updatedAt).toLocaleString()}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
