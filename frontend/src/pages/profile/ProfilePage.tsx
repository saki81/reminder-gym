import { useNavigate } from "react-router-dom";
import { Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { ProfileInfoCard } from "@/components/profile/ProfileInfoCard";
import { ChangePasswordCard } from "@/components/profile/ChangePasswordCard";
import { useAuth } from "@/hooks/shared/useAuth";



export const ProfilePage = () => {
  const navigate = useNavigate();
  const { hasRole } = useAuth();


  return (
    <div className="max-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Profile</h1>
        <p className="text-sm text-muted-foreground">
            Manage your personal information and password.
        </p>
      </div>

      <ProfileInfoCard />

      <ChangePasswordCard />

      {hasRole(["OWNER"]) && (
        <Card>
          <CardHeader>
            <CardTitle>Staff</CardTitle>
            <CardDescription>
               Invite workers and choose which of your gyms they can access.
            </CardDescription>
          </CardHeader>
          <CardContent>
             <Button variant="outline" size="sm" onClick={() => navigate("/staff")}>
                <Users size={14} className="mr-1.5"/>
                Manage staff
             </Button>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
