// src/components/ProtectedRoute.tsx
//
// A "guard" component. Wrap any page with this and it will only render
// if the user is logged in (has a token). Otherwise it redirects to /login.
//
// Usage in App.tsx:
//   <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />

import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({
  children,
}: {
  children: React.ReactNode;
}) {
  const { token } = useAuth();

  // If no token → send the user to /login.
  // `replace` means the /dashboard URL is replaced in history,
  // so pressing Back won't loop them back to the page they can't access.
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}
