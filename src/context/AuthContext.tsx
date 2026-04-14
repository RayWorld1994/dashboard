// src/context/AuthContext.tsx
//
// React Context lets you share data across the entire component tree
// without having to pass props manually through every level.
//
// Here we create an "AuthContext" that holds:
//   - `token`  : the JWT string (or null when logged out)
//   - `login`  : a function to save the token (call this after a successful login)
//   - `logout` : a function to clear the token
//
// Any component in the app can read the current auth state with:
//   const { token, login, logout } = useAuth();
//
// The token is persisted in localStorage so it survives page refreshes.

import { createContext, useContext, useState } from "react";

interface AuthContextValue {
  token: string | null;
  login: (token: string) => void;
  logout: () => void;
}

// createContext creates the context object.
// The default value here is just a fallback; in practice components will
// always be inside <AuthProvider> so they get the real value.
const AuthContext = createContext<AuthContextValue>({
  token: null,
  login: () => {},
  logout: () => {},
});

// AuthProvider wraps the whole app (see main.tsx).
// It holds the state and passes it down via Context.
export function AuthProvider({ children }: { children: React.ReactNode }) {
  // On first render, try to read an existing token from localStorage.
  // This means if the user refreshes the page, they stay logged in.
  const [token, setToken] = useState<string | null>(
    () => localStorage.getItem("token")
  );

  function login(newToken: string) {
    localStorage.setItem("token", newToken); // persist across refreshes
    setToken(newToken);
  }

  function logout() {
    localStorage.removeItem("token");
    setToken(null);
  }

  return (
    <AuthContext.Provider value={{ token, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// useAuth is a custom hook — a convenient shortcut so components
// don't have to import both useContext and AuthContext separately.
// Usage in any component: const { token, login, logout } = useAuth();
export function useAuth() {
  return useContext(AuthContext);
}
