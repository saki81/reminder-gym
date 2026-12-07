import type { UseFormSetError } from "react-hook-form";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "../ui/badge";
import { 
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle, 
} from "../ui/card";
import { EditProfileForm, type EditProfileFormValues } from "@/components/profile/EditProfileForm";
import { useAuth } from "@/hooks/shared/useAuth";
import { useGym } from "@/hooks/shared/useGym";
import { useUpdateProfile } from "@/hooks/auth/useUpdateProfile";
import { applyFieldErrors } from "@/hooks/shared/useFieldErrors";



export const ProfileInfoCard = () => {
    const { user } = useAuth();
    const { currentGym } = useGym();
    const updateProfile = useUpdateProfile();

    if (!user) return null;

    const initials = user.name
       ? user.name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()
       : user.email?.[0]?.toUpperCase() ?? "?";

    const handleSubmit = (
      data: EditProfileFormValues,
      setError: UseFormSetError<EditProfileFormValues>
    ) => {
        updateProfile.mutate(
            { name: data.name },
            { onError: (error) => applyFieldErrors(error, setError) }
        );
    };

    return (
        <Card>
           <CardHeader>
             <CardTitle>Personal information</CardTitle>
             <CardDescription>
               Your account details. Only your name can be changed here. 
             </CardDescription>
           </CardHeader>

           <CardContent>
              <div className="flex items-center gap-4">
                <Avatar className="size-14">
                   <AvatarFallback className="bg-primary/10 text-primary text-lg font-semibold">
                      {initials}
                   </AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                   <p className="truncate font-medium">{user.name ?? "-"}</p> 
                   <p className="truncate text-sm text-muted-foreground">{user.email}</p>
                </div>
              </div>

              <dl className="grid gap-4 text-sm sm:grid-cols-2">
                <div className="space-y-1">
                  <dt className="text-muted-foreground">Email</dt>
                  <dd className="flex items-center gap-2">
                    <span className="truncate">{user.email}</span>
                    {user.emailVerified && <Badge variant="secondary">Verified</Badge>}
                  </dd>
                </div>

                <div className="space-y-1">
                  <dt className="text-muted-foreground">Role</dt>
                  <dd>
                    <Badge variant="outline">{user.role}</Badge>
                  </dd>
                </div>

                {currentGym && (
                    <div className="space-y-1">
                      <dt className="text-muted-foreground">Current gym</dt>
                      <dd>{currentGym.gymName}</dd>
                    </div>
                )}
              </dl>

              <EditProfileForm
                 key={user.name ?? "no-name"}
                 defaultValues={{ name: user.name ?? " "}}
                 onSubmit={handleSubmit} 
                 isPending={updateProfile.isPending}
              />
           </CardContent>
        </Card>
    );
};