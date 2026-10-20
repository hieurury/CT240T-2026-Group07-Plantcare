import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../../store";

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: string[];
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  allowedRoles,
}) => {
  const { isAuthenticated, user, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-100">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/sign-in" state={{ from: location }} replace />;
  }

  if (allowedRoles) {
    const normalizedUserRole = user?.role.replace(/^ROLE_/, "").toUpperCase();
    const normalizedAllowedRoles = allowedRoles.map((role) =>
      role.replace(/^ROLE_/, "").toUpperCase(),
    );

    if (!normalizedUserRole || !normalizedAllowedRoles.includes(normalizedUserRole)) {
      return <Navigate to="/" replace />;
    }
  }

  if (!user && isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
