import { useEffect, useRef } from "react";
import { useAppSelector, useAppDispatch } from "@/store/hooks";
import {
  setNotifications,
  setUnreadCount,
  addNotification,
} from "@/store/slices/notificationSlice";

/**
 * Hook to poll for new notifications
 * Checks for new notifications every 30 seconds
 */
export function useNotificationPolling(enabled = true) {
  const dispatch = useAppDispatch();
  const { token } = useAppSelector((state) => state.auth);
  const { items } = useAppSelector((state) => state.notifications);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!enabled || !token) {
      // Clear interval if polling is disabled or no token
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    // Initial fetch
    fetchUnreadCount();

    // Set up polling interval (every 30 seconds)
    intervalRef.current = setInterval(() => {
      fetchUnreadCount();
      fetchNewNotifications();
    }, 30000); // 30 seconds

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [enabled, token]);

  const fetchUnreadCount = async () => {
    if (!token) return;

    try {
      const response = await fetch("/api/notifications/unread-count", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const result = await response.json();
      if (result.success) {
        dispatch(setUnreadCount(result.data.count));
      }
    } catch (error) {
      console.error("Failed to fetch unread count:", error);
    }
  };

  const fetchNewNotifications = async () => {
    if (!token) return;

    try {
      // Fetch only unread notifications
      const response = await fetch("/api/notifications?read=false&limit=10", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const result = await response.json();
      
      if (result.success && result.data.length > 0) {
        const newNotifications = result.data;
        const existingIds = new Set(items.map((n) => n.id));
        
        // Add only truly new notifications
        newNotifications.forEach((notification: any) => {
          if (!existingIds.has(notification.id)) {
            dispatch(addNotification(notification));
          }
        });
      }
    } catch (error) {
      console.error("Failed to fetch new notifications:", error);
    }
  };

  return {
    fetchUnreadCount,
    fetchNewNotifications,
  };
}
