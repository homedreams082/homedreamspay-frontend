
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../../context/useAuth";
import type { UserRole } from "../../context/authTypes";

interface ProtectedRouteProps {
  allowedRoles?: UserRole[];
}

const getDashboardPath = (role: UserRole) => {
  switch (role) {
    case "platform_admin":
      return "/admin/dashboard";

    case "merchant":
      return "/merchant/dashboard";

    case "institution_admin":
      return "/institution/dashboard";

    default:
      return "/dashboard";
  }
};

const ProtectedRoute = ({
  allowedRoles,
}: ProtectedRouteProps) => {
  const { user, isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="d-flex justify-content-center align-items-center min-vh-100">
        <div className="text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>

          <p className="mt-3 text-muted">
            Checking your session...
          </p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location }}
      />
    );
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <Navigate
        to={getDashboardPath(user.role)}
        replace
      />
    );
  }

  return <Outlet />;
};

export default ProtectedRoute;
