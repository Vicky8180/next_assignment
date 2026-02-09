import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { NotificationWithRelations } from '@/lib/types';

interface NotificationState {
  items: NotificationWithRelations[];
  unreadCount: number;
  isLoading: boolean;
  error: string | null;
}

const initialState: NotificationState = {
  items: [],
  unreadCount: 0,
  isLoading: false,
  error: null,
};

const notificationSlice = createSlice({
  name: 'notification',
  initialState,
  reducers: {
    setNotifications: (state, action: PayloadAction<NotificationWithRelations[]>) => {
      state.items = action.payload;
      state.error = null;
    },
    addNotification: (state, action: PayloadAction<NotificationWithRelations>) => {
      state.items.unshift(action.payload); // Add to beginning
      if (!action.payload.read) {
        state.unreadCount += 1;
      }
    },
    prependNotifications: (state, action: PayloadAction<NotificationWithRelations[]>) => {
      state.items = [...action.payload, ...state.items];
    },
    appendNotifications: (state, action: PayloadAction<NotificationWithRelations[]>) => {
      state.items = [...state.items, ...action.payload];
    },
    markAsRead: (state, action: PayloadAction<string>) => {
      const notification = state.items.find(n => n.id === action.payload);
      if (notification && !notification.read) {
        notification.read = true;
        notification.readAt = new Date();
        state.unreadCount = Math.max(0, state.unreadCount - 1);
      }
    },
    markAllAsRead: (state) => {
      state.items.forEach(notification => {
        if (!notification.read) {
          notification.read = true;
          notification.readAt = new Date();
        }
      });
      state.unreadCount = 0;
    },
    removeNotification: (state, action: PayloadAction<string>) => {
      const notification = state.items.find(n => n.id === action.payload);
      if (notification && !notification.read) {
        state.unreadCount = Math.max(0, state.unreadCount - 1);
      }
      state.items = state.items.filter(n => n.id !== action.payload);
    },
    setUnreadCount: (state, action: PayloadAction<number>) => {
      state.unreadCount = action.payload;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
      state.isLoading = false;
    },
    clearNotifications: (state) => {
      state.items = [];
      state.unreadCount = 0;
      state.error = null;
    },
  },
});

export const {
  setNotifications,
  addNotification,
  prependNotifications,
  appendNotifications,
  markAsRead,
  markAllAsRead,
  removeNotification,
  setUnreadCount,
  setLoading,
  setError,
  clearNotifications,
} = notificationSlice.actions;

export default notificationSlice.reducer;
