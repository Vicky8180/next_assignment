/**
 * Task Slice
 * Manages task state
 */

import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

interface Task {
  id: string;
  title: string;
  description: string | null;
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  status: 'TODO' | 'IN_PROGRESS' | 'DONE';
  dueDate: string | null;
  projectId: string;
  assigneeId: string | null;
  creatorId: string;
  createdAt: string;
  updatedAt: string;
  project?: {
    id: string;
    name: string;
  };
  assignee?: {
    id: string;
    name: string;
    email: string;
  } | null;
  creator?: {
    id: string;
    name: string;
    email: string;
  };
}

interface TaskState {
  items: Task[];
  myTasks: Task[];
  selectedTask: Task | null;
  filters: {
    status?: 'TODO' | 'IN_PROGRESS' | 'DONE';
    priority?: 'LOW' | 'MEDIUM' | 'HIGH';
    projectId?: string;
  };
  isLoading: boolean;
  error: string | null;
}

const initialState: TaskState = {
  items: [],
  myTasks: [],
  selectedTask: null,
  filters: {},
  isLoading: false,
  error: null,
};

const taskSlice = createSlice({
  name: 'tasks',
  initialState,
  reducers: {
    setTasks: (state, action: PayloadAction<Task[]>) => {
      state.items = action.payload;
      state.isLoading = false;
      state.error = null;
    },
    setMyTasks: (state, action: PayloadAction<Task[]>) => {
      state.myTasks = action.payload;
    },
    addTask: (state, action: PayloadAction<Task>) => {
      state.items.unshift(action.payload);
      if (action.payload.assigneeId === state.myTasks[0]?.assigneeId) {
        state.myTasks.unshift(action.payload);
      }
    },
    updateTask: (state, action: PayloadAction<Task>) => {
      const index = state.items.findIndex((t) => t.id === action.payload.id);
      if (index !== -1) {
        state.items[index] = action.payload;
      }
      const myIndex = state.myTasks.findIndex((t) => t.id === action.payload.id);
      if (myIndex !== -1) {
        state.myTasks[myIndex] = action.payload;
      }
      if (state.selectedTask?.id === action.payload.id) {
        state.selectedTask = action.payload;
      }
    },
    removeTask: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter((t) => t.id !== action.payload);
      state.myTasks = state.myTasks.filter((t) => t.id !== action.payload);
      if (state.selectedTask?.id === action.payload) {
        state.selectedTask = null;
      }
    },
    setSelectedTask: (state, action: PayloadAction<Task | null>) => {
      state.selectedTask = action.payload;
    },
    setFilters: (state, action: PayloadAction<TaskState['filters']>) => {
      state.filters = action.payload;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
      state.isLoading = false;
    },
  },
});

export const {
  setTasks,
  setMyTasks,
  addTask,
  updateTask,
  removeTask,
  setSelectedTask,
  setFilters,
  setLoading,
  setError,
} = taskSlice.actions;

export default taskSlice.reducer;
