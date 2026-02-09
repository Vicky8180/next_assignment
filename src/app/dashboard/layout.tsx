"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAppSelector, useAppDispatch } from "@/store/hooks";
import { setCredentials, clearCredentials } from "@/store/slices/authSlice";
import Sidebar from "@/components/layout/Sidebar";
import Header from "@/components/layout/Header";
import { Spinner } from "@/components/ui";
import { ErrorBoundary } from "@/components/shared/ErrorBoundary";
import { useNotificationPolling } from "@/hooks/useNotificationPolling";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { user, token } = useAppSelector((state) => state.auth);

  // Enable notification polling when user is authenticated
  useNotificationPolling(!!user && !!token);

  useEffect(() => {
    // Check if user is authenticated
    const storedToken = localStorage.getItem("token");

    if (!storedToken) {
      router.push("/auth/login");
      return;
    }

    // If we have a token but no user, fetch user data
    if (storedToken && !user) {
      fetchUserData(storedToken);
    }
  }, [user, router]);

  const fetchUserData = async (token: string) => {
    try {
      const response = await fetch("/api/auth/me", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Failed to fetch user data");
      }

      const data = await response.json();
      dispatch(
        setCredentials({
          user: data.data,
          token,
        })
      );
    } catch (error) {
      console.error("Failed to fetch user:", error);
      dispatch(clearCredentials());
      localStorage.removeItem("token");
      router.push("/auth/login");
    }
  };

  // Show loading while checking authentication
  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-slate-50">
        <Sidebar />
        <div className="lg:pl-64">
          <Header />
          <main className="py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
            <ErrorBoundary>{children}</ErrorBoundary>
          </main>
        </div>
      </div>
    </ErrorBoundary>
  );
}
