"use client";

import { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui";
import { ExclamationTriangleIcon } from "@heroicons/react/24/outline";

interface DeleteUserConfirmProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  user: {
    id: string;
    name: string;
    email: string;
    role: "ADMIN" | "MEMBER";
  } | null;
}

export function DeleteUserConfirm({
  isOpen,
  onClose,
  onSuccess,
  user,
}: DeleteUserConfirmProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleDelete = async () => {
    if (!user) return;

    setError("");
    setIsLoading(true);

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`/api/users/${user.id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Failed to delete user");
        return;
      }

      onSuccess();
      onClose();
    } catch (err) {
      setError("An unexpected error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  if (!user) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Delete User" size="sm">
      <div className="space-y-4">
        <div className="flex items-start gap-3 bg-red-50 border border-red-200 rounded-lg p-4">
          <ExclamationTriangleIcon className="h-6 w-6 text-red-600 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <h4 className="text-sm font-semibold text-red-900 mb-1">
              Warning: This action cannot be undone
            </h4>
            <p className="text-sm text-red-700">
              All projects and tasks created by this user will also be deleted.
            </p>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
            {error}
          </div>
        )}

        <div className="space-y-2">
          <p className="text-slate-700">
            Are you sure you want to delete this user?
          </p>
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 space-y-1">
            <p className="text-sm">
              <span className="font-medium text-slate-700">Name:</span>{" "}
              <span className="text-slate-900">{user.name}</span>
            </p>
            <p className="text-sm">
              <span className="font-medium text-slate-700">Email:</span>{" "}
              <span className="text-slate-900">{user.email}</span>
            </p>
            <p className="text-sm">
              <span className="font-medium text-slate-700">Role:</span>{" "}
              <span
                className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                  user.role === "ADMIN"
                    ? "bg-purple-100 text-purple-800"
                    : "bg-blue-100 text-blue-800"
                }`}
              >
                {user.role}
              </span>
            </p>
          </div>
        </div>

        <div className="flex gap-3 pt-2">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            className="flex-1"
            disabled={isLoading}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="danger"
            onClick={handleDelete}
            className="flex-1"
            isLoading={isLoading}
          >
            Delete User
          </Button>
        </div>
      </div>
    </Modal>
  );
}
