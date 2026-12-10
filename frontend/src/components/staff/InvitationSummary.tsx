import { Badge } from "../ui/badge";
import type { InvitationPreview } from "@/types";

 
type Props = {
  invitation: InvitationPreview; 
}


export const InvitationSummary = ({ invitation }: Props) => {
   return (
      <div className="space-y-3 rounded-lg border bg-muted/30 p-4 text-sm">
        <p>
            <span className="font-medium">{invitation.invitedBy}</span> invited you to join as staff.
        </p>

        <div className="space-y-1.5">
          <p className="text-xs text-muted-foreground">Gyms</p>
          <div className="flex flex-wrap gap-1.5">
            {invitation.gyms.map((gym) => (
               <Badge key={gym.id} variant="outline">
                  {gym.gymName}
                  {gym.city ? ` . ${gym.city}` : ""}
               </Badge>
            ))}
          </div>
        </div>

        <p className="text-xs text-muted-foreground">
            Valid until {new Date(invitation.expiresAt).toLocaleDateString("sr-Latn-BA")}
        </p>
      </div>
   );
};