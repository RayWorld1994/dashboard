import { createSlice } from "@reduxjs/toolkit";

// The shape of the data this slice manages
interface Notification {
  id: string;
  message: string;
  read: boolean;
}

interface UiState {
  sidebarOpen: boolean;
  theme: "light" | "dark";
  notifications: Notification[];
}

// Read the saved theme from localStorage when the app first loads.
// If nothing is saved, default to "light".
function loadTheme(): "light" | "dark" {
  try {
    const saved = localStorage.getItem("theme");
    return saved === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}

const initialState: UiState = {
  sidebarOpen: true,
  theme: loadTheme(),
  notifications: [
    { id: "1", message: "New user registered", read: false },
    { id: "2", message: "Project Alpha completed", read: false },
    { id: "3", message: "3 tasks overdue", read: true },
  ],
};

const uiSlice = createSlice({
  name: "ui",
  initialState,
  reducers: {
    // Toggle the sidebar between open and collapsed
    toggleSidebar(state) {
      state.sidebarOpen = !state.sidebarOpen;
    },

    // Switch between dark and light mode and save it to localStorage
    toggleTheme(state) {
      state.theme = state.theme === "dark" ? "light" : "dark";
      try {
        localStorage.setItem("theme", state.theme);
      } catch {
        // localStorage can fail in private browsing — ignore it
      }
    },

    // Mark a single notification as read
    markNotificationRead(state, action: { payload: string }) {
      const n = state.notifications.find((n) => n.id === action.payload);
      if (n) n.read = true;
    },
  },
});

export const { toggleSidebar, toggleTheme, markNotificationRead } =
  uiSlice.actions;
export default uiSlice.reducer;
