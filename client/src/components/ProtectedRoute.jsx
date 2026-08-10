import { Link, Navigate, Outlet, useLocation } from "react-router-dom";
import EmptyState from "./EmptyState.jsx";
import { Button } from "./ui.jsx";
import { getStoredAuth } from "../utils/auth.js";

function ProtectedRoute({ allowedRoles }) {
  const location = useLocation();
  const { token, user } = getStoredAuth();

  if (!token || !user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (allowedRoles?.length > 0 && !allowedRoles.includes(user.role)) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <EmptyState
          title="Access restricted"
          message="This workspace is not available for your account role."
        />
        <div className="mt-6 text-center">
          <Button as={Link} to="/dashboard">
            Go to Dashboard
          </Button>
        </div>
      </section>
    );
  }

  return <Outlet />;
}

export default ProtectedRoute;
