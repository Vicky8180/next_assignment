"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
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
  Modal,
  Input,
} from "@/components/ui";
import {
  ArrowLeftIcon,
  PencilIcon,
  TrashIcon,
  PlusIcon,
  UserPlusIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";

interface Project {
  id: string;
  name: string;
  description: string | null;
  status: string;
  ownerId: string;
  tasks: Array<{
    id: string;
    title: string;
    status: string;
    priority: string;
  }>;
  members: Array<{
    user: {
      id: string;
      name: string;
      email: string;
    };
  }>;
}

interface User {
  id: string;
  name: string;
  email: string;
}

export default function ProjectDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { token, user } = useAppSelector((state) => state.auth);
  const [project, setProject] = useState<Project | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showAddMemberModal, setShowAddMemberModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<User[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isAddingMember, setIsAddingMember] = useState(false);

  useEffect(() => {
    fetchProject();
  }, [params.id]);

  const fetchProject = async () => {
    try {
      const response = await fetch(`/api/projects/${params.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const data = await response.json();
        setProject(data.data);
      } else {
        router.push("/dashboard/projects");
      }
    } catch (error) {
      console.error("Failed to fetch project:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this project?")) return;

    setIsDeleting(true);
    try {
      const response = await fetch(`/api/projects/${params.id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        router.push("/dashboard/projects");
      } else {
        alert("Failed to delete project");
      }
    } catch (error) {
      console.error("Failed to delete project:", error);
      alert("An error occurred");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleSearchUsers = async () => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }

    setIsSearching(true);
    try {
      const response = await fetch(`/api/users?q=${encodeURIComponent(searchQuery)}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const data = await response.json();
        // Filter out users already in the project
        const memberIds = project?.members.map(m => m.user.id) || [];
        const filtered = data.data.filter((u: User) => !memberIds.includes(u.id));
        setSearchResults(filtered);
      }
    } catch (error) {
      console.error("Failed to search users:", error);
    } finally {
      setIsSearching(false);
    }
  };

  const handleAddMember = async (userId: string) => {
    setIsAddingMember(true);
    try {
      const response = await fetch(`/api/projects/${params.id}/members`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ userId }),
      });

      if (response.ok) {
        // Refresh project data
        await fetchProject();
        setShowAddMemberModal(false);
        setSearchQuery("");
        setSearchResults([]);
      } else {
        const data = await response.json();
        alert(data.error || "Failed to add member");
      }
    } catch (error) {
      console.error("Failed to add member:", error);
      alert("An error occurred");
    } finally {
      setIsAddingMember(false);
    }
  };

  const handleRemoveMember = async (userId: string) => {
    if (!confirm("Are you sure you want to remove this member?")) return;

    try {
      const response = await fetch(`/api/projects/${params.id}/members`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ userId }),
      });

      if (response.ok) {
        await fetchProject();
      } else {
        const data = await response.json();
        alert(data.error || "Failed to remove member");
      }
    } catch (error) {
      console.error("Failed to remove member:", error);
      alert("An error occurred");
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!project) {
    return <div>Project not found</div>;
  }

  const isOwner = project.ownerId === user?.id;

  const getStatusVariant = (status: string) => {
    switch (status) {
      case "ACTIVE":
        return "success";
      case "ON_HOLD":
        return "warning";
      case "COMPLETED":
        return "info";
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link href="/dashboard/projects">
            <Button variant="ghost" size="sm">
              <ArrowLeftIcon className="h-5 w-5" />
            </Button>
          </Link>
          <div>
            <div className="flex items-center space-x-3">
              <h1 className="text-3xl font-bold text-gray-900">
                {project.name}
              </h1>
              <Badge variant={getStatusVariant(project.status)}>
                {project.status.replace("_", " ")}
              </Badge>
            </div>
            <p className="text-gray-600 mt-1">
              {project.description || "No description"}
            </p>
          </div>
        </div>
        {isOwner && (
          <div className="flex space-x-3">
            <Link href={`/dashboard/projects/${params.id}/edit`}>
              <Button variant="outline" size="sm">
                <PencilIcon className="h-5 w-5" />
              </Button>
            </Link>
            <Button
              variant="danger"
              size="sm"
              onClick={handleDelete}
              isLoading={isDeleting}
            >
              <TrashIcon className="h-5 w-5" />
            </Button>
          </div>
        )}
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Tasks */}
        <div className="lg:col-span-2 space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Tasks</CardTitle>
                <Link href={`/dashboard/tasks/new?projectId=${project.id}`}>
                  <Button variant="primary" size="sm">
                    <PlusIcon className="h-4 w-4 mr-2" />
                    Add Task
                  </Button>
                </Link>
              </div>
            </CardHeader>
            <CardContent>
              {project.tasks.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <p>No tasks yet</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {project.tasks.map((task) => (
                    <Link
                      key={task.id}
                      href={`/dashboard/tasks/${task.id}`}
                      className="block"
                    >
                      <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                        <span className="text-sm font-medium text-gray-900">
                          {task.title}
                        </span>
                        <div className="flex items-center space-x-2">
                          <Badge
                            variant={getPriorityVariant(task.priority)}
                            size="sm"
                          >
                            {task.priority}
                          </Badge>
                          <Badge
                            variant={getStatusVariant(task.status)}
                            size="sm"
                          >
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
        </div>

        {/* Members */}
        <div>
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Team Members</CardTitle>
                {isOwner && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowAddMemberModal(true)}
                  >
                    <UserPlusIcon className="h-4 w-4 mr-2" />
                    Add Member
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {project.members.map((member) => {
                  const isMemberOwner = member.user.id === project.ownerId;
                  return (
                    <div
                      key={member.user.id}
                      className="flex items-center justify-between"
                    >
                      <div className="flex items-center space-x-3">
                        <div className="h-10 w-10 rounded-full bg-blue-600 flex items-center justify-center">
                          <span className="text-white font-medium text-sm">
                            {member.user.name.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center space-x-2">
                            <p className="text-sm font-medium text-gray-900 truncate">
                              {member.user.name}
                            </p>
                            {isMemberOwner && (
                              <Badge variant="info" size="sm">
                                Owner
                              </Badge>
                            )}
                          </div>
                          <p className="text-xs text-gray-500 truncate">
                            {member.user.email}
                          </p>
                        </div>
                      </div>
                      {isOwner && !isMemberOwner && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRemoveMember(member.user.id)}
                          className="text-red-600 hover:bg-red-50"
                        >
                          <XMarkIcon className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Add Member Modal */}
      <Modal
        isOpen={showAddMemberModal}
        onClose={() => {
          setShowAddMemberModal(false);
          setSearchQuery("");
          setSearchResults([]);
        }}
        title="Add Team Member"
        size="md"
      >
        <div className="space-y-4">
          <div className="flex space-x-2">
            <Input
              placeholder="Search by name or email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === "Enter") {
                  handleSearchUsers();
                }
              }}
            />
            <Button
              variant="primary"
              onClick={handleSearchUsers}
              isLoading={isSearching}
            >
              Search
            </Button>
          </div>

          {searchResults.length > 0 && (
            <div className="border border-gray-200 rounded-lg divide-y divide-gray-200 max-h-96 overflow-y-auto">
              {searchResults.map((searchUser) => (
                <div
                  key={searchUser.id}
                  className="flex items-center justify-between p-3 hover:bg-gray-50"
                >
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {searchUser.name}
                    </p>
                    <p className="text-xs text-gray-500">{searchUser.email}</p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleAddMember(searchUser.id)}
                    isLoading={isAddingMember}
                  >
                    Add
                  </Button>
                </div>
              ))}
            </div>
          )}

          {searchQuery && searchResults.length === 0 && !isSearching && (
            <p className="text-sm text-gray-500 text-center py-4">
              No users found. Try a different search term.
            </p>
          )}
        </div>
      </Modal>
    </div>
  );
}
