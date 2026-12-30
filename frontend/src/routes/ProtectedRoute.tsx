import { Navigate, Outlet, useLocation } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { useAuth } from "../hooks/shared/useAuth";


export function ProtectedRoute() {
  const { isLoading, user } = useAuth();
  const location = useLocation();

  console.log(user);
  if (isLoading ) {
    return (
      <div className="min-h-svh flex items-center justify-center bg-background">
        <Loader2
          size={28}
          className="animate-spin text-primary"
        />
      </div>
    );
  }
 
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!user?.emailVerified) {
    return <Navigate to="/verify-otp" replace />;
  }

  if (user.role === "ADMIN" && !location.pathname.startsWith("/admin")) {
    return <Navigate to="/admin" replace />
  }

  if (user.role === "STAFF" && !user.activeGymId && location.pathname !== "/no-access") {
    return <Navigate to="/no-access" replace />;
 }

  return <Outlet />;
}
