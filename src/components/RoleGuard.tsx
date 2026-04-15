import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

interface RoleGuardProps {
  allowedRoles: string[];
  children: React.ReactNode;
  redirectTo?: string;
}

// Wraps pages that are only accessible to specific roles.
// Usage: <RoleGuard allowedRoles={["admin"]}><UsersPage /></RoleGuard>
export default function RoleGuard({
  allowedRoles,
  children,
  redirectTo = "/dashboard",
}: RoleGuardProps) {
  const { role } = useAuth();

  if (!role || !allowedRoles.includes(role)) {
    return <Navigate to={redirectTo} replace />;
  }

  return <>{children}</>;
}
