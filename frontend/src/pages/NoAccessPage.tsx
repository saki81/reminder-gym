import { Navigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/shared/useAuth";
import { useLogout } from "@/hooks/auth/useLogout";


export const NoAccessPage = () => {
    const { user } = useAuth();
    const { mutate: logout, isPending } = useLogout();

    if (user?.activeGymId) return <Navigate to="/dashboard" replace/>

    return (
        <div className="space-y-4 text-center">
          <p className="text-sm text-muted-foreground">
             You no longer have access to any gym. Contact the gym owner to restore your access.
          </p>
          <Button
            variant="outline"
            className="w-full"
            disabled={isPending}
            onClick={() => logout()}
          >
            {isPending ? "Logging out" : "Log out"}
          </Button>
        </div>
    )
}