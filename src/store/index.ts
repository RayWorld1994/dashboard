import { configureStore } from "@reduxjs/toolkit";
import uiReducer from "../features/uiSlice";
import userReducer from "../features/userSlice";
import dashboardReducer from "../features/dashboardSlice";

// configureStore combines all slices into one global store.
// Think of it as one big object: { ui: {...}, user: {...}, dashboard: {...} }
export const store = configureStore({
  reducer: {
    ui: uiReducer,
    user: userReducer,
    dashboard: dashboardReducer,
  },
});

// These types let TypeScript know the exact shape of your state and dispatch.
// You'll use them in your components via useAppSelector and useAppDispatch.
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
