import { createContext, useContext, useState } from "react";

// ── JWT decoding ─────────────────────────────────────────────────────────────
// JWT structure: header.payload.signature
// The payload is base64url-encoded JSON — not secret, just not tamper-proof.
// We decode it to read role/email without an extra /me API call.

interface TokenPayload {
  userId: number;
  email: string;
  role: string;
  exp: number;
}

function decodeToken(token: string): TokenPayload | null {
  try {
    const payload = token.split(".")[1];
    // atob decodes base64; replace handles base64url → base64 differences
    const json = atob(payload.replace(/-/g, "+").replace(/_/g, "/"));
    return JSON.parse(json) as TokenPayload;
  } catch {
    return null;
  }
}

// ── Context ───────────────────────────────────────────────────────────────────

interface AuthContextValue {
  token: string | null;
  role: string | null;
  email: string | null;
  login: (token: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue>({
  token: null,
  role: null,
  email: null,
  login: () => {},
  logout: () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(
    () => localStorage.getItem("token")
  );

  // Decode the token on each render so role/email are always up to date.
  const payload = token ? decodeToken(token) : null;
  const role = payload?.role ?? null;
  const email = payload?.email ?? null;

  function login(newToken: string) {
    localStorage.setItem("token", newToken);
    setToken(newToken);
  }

  function logout() {
    localStorage.removeItem("token");
    setToken(null);
  }

  return (
    <AuthContext.Provider value={{ token, role, email, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
