/**
 * Redux Store Configuration
 * Configures the Redux store with all reducers
 */

import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import projectReducer from './slices/projectSlice';
import taskReducer from './slices/taskSlice';
import uiReducer from './slices/uiSlice';
import activityReducer from './slices/activitySlice';
import notificationReducer from './slices/notificationSlice';

export const makeStore = () => {
  return configureStore({
    reducer: {
      auth: authReducer,
      projects: projectReducer,
      tasks: taskReducer,
      ui: uiReducer,
      activities: activityReducer,
      notifications: notificationReducer,
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({
        serializableCheck: {
          // Ignore these paths in the state
          ignoredActions: [
            'projects/setProjects',
            'tasks/setTasks',
            'activities/setActivities',
            'notifications/setNotifications',
          ],
          ignoredPaths: [
            'projects.items',
            'tasks.items',
            'activities.items',
            'notifications.items',
          ],
        },
      }),
  });
};

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore['getState']>;
export type AppDispatch = AppStore['dispatch'];
