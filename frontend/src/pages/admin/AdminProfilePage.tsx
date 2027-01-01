import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ChangePasswordCard } from "@/components/profile/ChangePasswordCard";
import { useAuth } from "@/hooks/shared/useAuth";


export const AdminProfilePage = () => {
    const { user } = useAuth();

    const initials = user?.name
       ? user.name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()
       : user?.email?.[0]?.toUpperCase() ?? "?";

    return (
        <div className="mx-auto w-full max-w-2xl space-y-6">
           <div>
              <h1 className="text-2xl font-bold">Profile</h1>
              <p className="">Manage your account and password</p>
           </div>

           <Card>
             <CardHeader>
                <CardTitle>Personal information</CardTitle>
                <CardDescription>Your account details</CardDescription>
             </CardHeader>
             <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                   <Avatar>
                     <AvatarFallback>
                        {initials}
                     </AvatarFallback>
                   </Avatar>
                   <div>
                     <p className="font-medium">{user?.name ?? "Admin"}</p>
                     <p className="text-sm text-muted-foreground">{user?.email}</p>
                   </div>
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="space-y-1">
                       <p className="text-muted-foreground">Email</p>
                       <p className="flex items-center gap-2">
                        {user?.email}
                        {user?.emailVerified && <Badge variant="outline">Verified</Badge>}
                       </p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-muted-foreground">
                        <Badge>{user?.role}</Badge>
                      </p>
                    </div>
                </div>
             </CardContent>
           </Card>
           
           <ChangePasswordCard />
        </div>
    )
}