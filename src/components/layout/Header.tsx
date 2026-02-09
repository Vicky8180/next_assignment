"use client";

import { useAppSelector } from "@/store/hooks";
import { Badge } from "@/components/ui";
import NotificationBell from "@/components/features/notifications/NotificationBell";

export default function Header() {
  const { user } = useAppSelector((state) => state.auth);

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-10 shadow-sm">
      <div className="px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex items-center justify-between">
          <div className="flex-1 min-w-0">
            <h2 className="text-2xl font-bold text-slate-900 truncate">
              Welcome back, {user?.name?.split(" ")[0]}!
            </h2>
          
          </div>
          <div className="flex items-center space-x-3">
            <NotificationBell />
            <Badge variant={user?.role === "ADMIN" ? "purple" : "default"}>
              {user?.role}
            </Badge>
          </div>
        </div>
      </div>
    </header>
  );
}
