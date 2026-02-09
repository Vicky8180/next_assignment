"use client";

import { useEffect, useState } from "react";
import { useAppSelector } from "@/store/hooks";
import { Card, CardHeader, CardTitle, CardContent, Badge, Spinner } from "@/components/ui";
import FadeIn from "@/components/animation/FadeIn";
import { FolderIcon, CheckCircleIcon, ClockIcon, UsersIcon, PlusIcon } from "@heroicons/react/24/outline";
import Link from "next/link";

interface DashboardStats {
  totalProjects: number;
  activeProjects: number;
  completedProjects: number;
  totalTasks: number;
  completedTasks: number;
  pendingTasks: number;
  myTasks: number;
  overdueTasks: number;
}

interface RecentTask {
  id: string;
  title: string;
  priority: string;
  status: string;
  project: {
    name: string;
  };
  dueDate: string;
}

export default function DashboardPage() {
  const { token } = useAppSelector((state) => state.auth);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentTasks, setRecentTasks] = useState<RecentTask[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [statsRes, tasksRes] = await Promise.all([
        fetch("/api/dashboard/stats", {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch("/api/tasks?limit=5", {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);

      const statsData = await statsRes.json();
      const tasksData = await tasksRes.json();

      if (statsRes.ok) setStats(statsData.data);
      if (tasksRes.ok) setRecentTasks(tasksData.data);
    } catch (error) {
      console.error("Failed to fetch dashboard data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Spinner size="lg" />
      </div>
    );
  }

  const statCards = [
    {
      title: "Total Projects",
      value: stats?.totalProjects || 0,
      icon: FolderIcon,
      gradient: "from-primary-500 to-primary-600",
      href: "/dashboard/projects",
    },
    {
      title: "Total Tasks",
      value: stats?.totalTasks || 0,
      icon: CheckCircleIcon,
      gradient: "from-success-500 to-success-600",
      href: "/dashboard/tasks",
    },
    {
      title: "Pending Tasks",
      value: stats?.pendingTasks || 0,
      icon: ClockIcon,
      gradient: "from-warning-500 to-warning-600",
      href: "/dashboard/tasks?status=TODO,IN_PROGRESS",
    },
    {
      title: "My Tasks",
      value: stats?.myTasks || 0,
      icon: UsersIcon,
      gradient: "from-purple-500 to-purple-600",
      href: "/dashboard/tasks",
    },
  ];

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

  return (
    <div className="space-y-8">
      {/* Header */}
      <FadeIn>
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Dashboard</h1>
          <p className="text-slate-600 mt-1">
            Welcome back! Here's an overview of your projects and tasks.
          </p>
        </div>
      </FadeIn>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => (
          <FadeIn key={stat.title} delay={index * 0.1}>
            <Link href={stat.href}>
              <Card hover className="h-full group">
                <div className="flex items-center justify-between p-6">
                  <div>
                    <p className="text-sm font-medium text-slate-600">
                      {stat.title}
                    </p>
                    <p className="text-3xl font-bold text-slate-900 mt-2">
                      {stat.value}
                    </p>
                  </div>
                  <div className={`bg-gradient-to-br ${stat.gradient} p-3 rounded-xl shadow-md group-hover:shadow-lg transition-all duration-200`}>
                    <stat.icon className="h-6 w-6 text-white" />
                  </div>
                </div>
              </Card>
            </Link>
          </FadeIn>
        ))}
      </div>

      {/* Additional Stats Row */}
      <FadeIn delay={0.4}>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-sm text-slate-600">Active Projects</p>
                <p className="text-2xl font-bold text-blue-600 mt-2">
                  {stats?.activeProjects || 0}
                </p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-sm text-slate-600">Completed Tasks</p>
                <p className="text-2xl font-bold text-green-600 mt-2">
                  {stats?.completedTasks || 0}
                </p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-sm text-slate-600">Overdue Tasks</p>
                <p className="text-2xl font-bold text-red-600 mt-2">
                  {stats?.overdueTasks || 0}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </FadeIn>

      {/* Recent Tasks */}
      <FadeIn delay={0.5}>
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Recent Tasks</CardTitle>
              <Link
                href="/dashboard/tasks"
                className="text-sm text-blue-600 hover:text-blue-700 font-medium transition-colors"
              >
                View All →
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            {recentTasks.length === 0 ? (
              <div className="text-center py-12 text-slate-500">
                <CheckCircleIcon className="h-12 w-12 mx-auto mb-3 text-slate-400" />
                <p className="text-lg font-medium mb-2">No tasks yet</p>
                <p className="text-sm mb-4">Create your first task to get started!</p>
                <Link
                  href="/dashboard/tasks"
                  className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition-colors shadow-sm"
                >
                  <PlusIcon className="h-4 w-4 mr-2" />
                  Create Task
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {recentTasks.map((task) => (
                  <Link
                    key={task.id}
                    href={`/dashboard/tasks/${task.id}`}
                    className="block"
                  >
                    <div className="flex items-center justify-between p-4 bg-slate-50 hover:bg-slate-100 rounded-lg transition-all duration-200 hover:shadow-sm">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-slate-900 truncate">
                          {task.title}
                        </p>
                        <p className="text-xs text-slate-500 mt-1">
                          {task.project.name}
                        </p>
                      </div>
                      <div className="flex items-center space-x-2 ml-4 flex-shrink-0">
                        <Badge
                          variant={getPriorityVariant(task.priority)}
                          size="sm"
                        >
                          {task.priority}
                        </Badge>
                        <Badge variant={getStatusVariant(task.status)} size="sm">
                          {task.status.replace("_", " ")}
                        </Badge>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </FadeIn>

      {/* Quick Actions */}
      <FadeIn delay={0.6}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white border-none shadow-lg hover:shadow-xl transition-all duration-300">
            <CardContent className="pt-6 pb-6">
              <FolderIcon className="h-10 w-10 mb-3 opacity-90" />
              <h3 className="text-xl font-bold mb-2">Create New Project</h3>
              <p className="text-blue-100 mb-4 text-sm">
                Start organizing your work with a new project
              </p>
              <Link
                href="/dashboard/projects/new"
                className="inline-flex items-center px-4 py-2 bg-white text-blue-600 font-medium rounded-lg hover:bg-blue-50 transition-colors shadow-md"
              >
                Get Started →
              </Link>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-500 to-pink-600 text-white border-none shadow-lg hover:shadow-xl transition-all duration-300">
            <CardContent className="pt-6 pb-6">
              <UsersIcon className="h-10 w-10 mb-3 opacity-90" />
              <h3 className="text-xl font-bold mb-2">Invite Team Members</h3>
              <p className="text-purple-100 mb-4 text-sm">
                Collaborate with your team on projects
              </p>
              <Link
                href="/dashboard/team"
                className="inline-flex items-center px-4 py-2 bg-white text-purple-600 font-medium rounded-lg hover:bg-purple-50 transition-colors shadow-md"
              >
                Manage Team →
              </Link>
            </CardContent>
          </Card>
        </div>
      </FadeIn>
    </div>
  );
}
