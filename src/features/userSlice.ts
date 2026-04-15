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

// Decode the JWT stored in localStorage to pre-populate the profile.
// This means Redux always has the correct role even on first load.
function loadProfileFromToken(): UserProfile | null {
  try {
    const token = localStorage.getItem("token");
    if (!token) return null;
    const payload = token.split(".")[1];
    const data = JSON.parse(atob(payload.replace(/-/g, "+").replace(/_/g, "/")));
    // We only get userId/email/role from the JWT.
    // Use the email local-part as a display name fallback.
    return {
      name: data.email?.split("@")[0] ?? "User",
      email: data.email ?? "",
      role: data.role ?? "user",
      avatarUrl: null,
    };
  } catch {
    return null;
  }
}

const initialState: UserState = {
  profile: loadProfileFromToken() ?? {
    name: "Alex Johnson",
    email: "alex@example.com",
    role: "user",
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
