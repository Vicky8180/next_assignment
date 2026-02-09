"use client";

import { useEffect, useState } from "react";
import { useAppSelector, useAppDispatch } from "@/store/hooks";
import {
  setActivities,
  appendActivities,
  setLoading,
  setError,
} from "@/store/slices/activitySlice";
import { ActivityWithRelations } from "@/lib/types";
import { Badge, Card, Spinner } from "@/components/ui";

export default function ActivitiesPage() {
  const dispatch = useAppDispatch();
  const { items, isLoading, error } = useAppSelector(
    (state) => state.activities
  );
  const { token, user } = useAppSelector((state) => state.auth);
  const [filterType, setFilterType] = useState<string>("");
  const [filterUserId, setFilterUserId] = useState<string>("");
  const [hasMore, setHasMore] = useState(true);

  useEffect(() => {
    if (token) {
      fetchActivities();
    }
  }, [token, filterType, filterUserId]);

  const fetchActivities = async (offset = 0) => {
    if (!token) return;

    dispatch(setLoading(true));
    try {
      const params = new URLSearchParams();
      params.append("limit", "50");
      params.append("offset", offset.toString());
      if (filterType) params.append("type", filterType);
      if (filterUserId) params.append("actorId", filterUserId);

      const response = await fetch(`/api/activities?${params.toString()}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const result = await response.json();
      
      if (result.success) {
        if (offset === 0) {
          dispatch(setActivities(result.data));
        } else {
          dispatch(appendActivities(result.data));
        }
        setHasMore(result.data.length === 50);
      } else {
        dispatch(setError(result.error?.message || "Failed to fetch activities"));
      }
    } catch (error) {
      dispatch(setError("Failed to fetch activities"));
      console.error("Failed to fetch activities:", error);
    } finally {
      dispatch(setLoading(false));
    }
  };

  const loadMore = () => {
    if (!isLoading && hasMore) {
      fetchActivities(items.length);
    }
  };

  const formatTime = (date: Date | string) => {
    const d = new Date(date);
    const now = new Date();
    const diff = now.getTime() - d.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (minutes < 1) return "Just now";
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return d.toLocaleDateString();
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case "PROJECT_CREATED":
        return "➕";
      case "PROJECT_UPDATED":
        return "✏️";
      case "PROJECT_DELETED":
        return "🗑️";
      case "PROJECT_STATUS_CHANGED":
        return "📊";
      case "MEMBER_ADDED":
        return "👤";
      case "MEMBER_REMOVED":
        return "👤";
      case "TASK_CREATED":
        return "📋";
      case "TASK_UPDATED":
        return "✏️";
      case "TASK_DELETED":
        return "🗑️";
      case "TASK_ASSIGNED":
        return "👷";
      case "TASK_STATUS_CHANGED":
        return "📊";
      case "TASK_PRIORITY_CHANGED":
        return "🔥";
      default:
        return "📌";
    }
  };

  const getTypeColor = (type: string) => {
    if (type.includes("CREATED") || type.includes("ADDED"))
      return "success";
    if (type.includes("DELETED") || type.includes("REMOVED"))
      return "danger";
    if (type.includes("UPDATED") || type.includes("CHANGED"))
      return "info";
    return "default";
  };

  const activityTypes = [
    { value: "", label: "All Activities" },
    { value: "PROJECT_CREATED", label: "Project Created" },
    { value: "PROJECT_UPDATED", label: "Project Updated" },
    { value: "PROJECT_DELETED", label: "Project Deleted" },
    { value: "PROJECT_STATUS_CHANGED", label: "Project Status Changed" },
    { value: "MEMBER_ADDED", label: "Member Added" },
    { value: "MEMBER_REMOVED", label: "Member Removed" },
    { value: "TASK_CREATED", label: "Task Created" },
    { value: "TASK_UPDATED", label: "Task Updated" },
    { value: "TASK_DELETED", label: "Task Deleted" },
    { value: "TASK_ASSIGNED", label: "Task Assigned" },
    { value: "TASK_STATUS_CHANGED", label: "Task Status Changed" },
    { value: "TASK_PRIORITY_CHANGED", label: "Task Priority Changed" },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Activity Feed</h1>
        <p className="mt-2 text-sm text-gray-600">
          {user?.role === "ADMIN"
            ? "Track all activities across the application"
            : "Track activities related to your projects and tasks"}
        </p>
      </div>

      {/* Filters */}
      <Card>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Activity Type
            </label>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {activityTypes.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
          </div>

          {user?.role === "ADMIN" && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Filter by User
              </label>
              <input
                type="text"
                placeholder="User ID"
                value={filterUserId}
                onChange={(e) => setFilterUserId(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          )}
        </div>
      </Card>

      {/* Activities List */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}

      {isLoading && items.length === 0 ? (
        <div className="flex justify-center py-12">
          <Spinner size="lg" />
        </div>
      ) : items.length === 0 ? (
        <Card>
          <div className="text-center py-12">
            <p className="text-gray-500">No activities found</p>
          </div>
        </Card>
      ) : (
        <div className="space-y-4">
          {items.map((activity: ActivityWithRelations) => (
            <Card key={activity.id} className="hover:shadow-md transition-shadow">
              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0">
                  <span className="text-3xl">{getActivityIcon(activity.type)}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-2">
                    <p className="text-sm font-medium text-gray-900">
                      {activity.actor.name}
                    </p>
                    <Badge variant={getTypeColor(activity.type)}>
                      {activity.type.replace(/_/g, " ")}
                    </Badge>
                  </div>
                  <p className="mt-1 text-sm text-gray-600">
                    {activity.description}
                  </p>
                  <div className="mt-2 flex items-center space-x-4 text-xs text-gray-500">
                    <span>{formatTime(activity.createdAt)}</span>
                    {activity.project && (
                      <span className="flex items-center">
                        📁 {activity.project.name}
                      </span>
                    )}
                    {activity.task && (
                      <span className="flex items-center">
                        📋 {activity.task.title}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </Card>
          ))}

          {hasMore && (
            <div className="flex justify-center pt-4">
              <button
                onClick={loadMore}
                disabled={isLoading}
                className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? "Loading..." : "Load More"}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
