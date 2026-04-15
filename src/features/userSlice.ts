import { createSlice } from "@reduxjs/toolkit";

interface UserProfile {
  name: string;
  email: string;
  role: string;
  avatarUrl: string | null;
}

interface UserState {
  profile: UserProfile | null;
}

const initialState: UserState = {
  // In a real app you'd populate this after login from the JWT or a /me endpoint.
  // For now we use a realistic placeholder so the UI has something to display.
  profile: {
    name: "Alex Johnson",
    email: "alex@example.com",
    role: "Admin",
    avatarUrl: null,
  },
};

const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    setProfile(state, action: { payload: UserProfile }) {
      state.profile = action.payload;
    },
    clearProfile(state) {
      state.profile = null;
    },
  },
});

export const { setProfile, clearProfile } = userSlice.actions;
export default userSlice.reducer;
