import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { ActivityWithRelations } from '@/lib/types';

interface ActivityState {
  items: ActivityWithRelations[];
  isLoading: boolean;
  error: string | null;
}

const initialState: ActivityState = {
  items: [],
  isLoading: false,
  error: null,
};

const activitySlice = createSlice({
  name: 'activity',
  initialState,
  reducers: {
    setActivities: (state, action: PayloadAction<ActivityWithRelations[]>) => {
      state.items = action.payload;
      state.error = null;
    },
    addActivity: (state, action: PayloadAction<ActivityWithRelations>) => {
      state.items.unshift(action.payload); // Add to beginning
    },
    prependActivities: (state, action: PayloadAction<ActivityWithRelations[]>) => {
      state.items = [...action.payload, ...state.items];
    },
    appendActivities: (state, action: PayloadAction<ActivityWithRelations[]>) => {
      state.items = [...state.items, ...action.payload];
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
      state.isLoading = false;
    },
    clearActivities: (state) => {
      state.items = [];
      state.error = null;
    },
  },
});

export const {
  setActivities,
  addActivity,
  prependActivities,
  appendActivities,
  setLoading,
  setError,
  clearActivities,
} = activitySlice.actions;

export default activitySlice.reducer;
