import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card } from "@/components/ui/card";
 
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { EmptyState } from "@/components/shared/EmptyState";
import { Loader } from "@/components/shared/Loader";
 
import { useInvitations } from "@/hooks/staff/useInvitations";
import { useResendInvitation } from "@/hooks/staff/useResendInvitation";
import { useRevokeInvitation } from "@/hooks/staff/useRevokeInvitation";


const formatDate = (value: string) => new Date(value).toLocaleDateString("sr-Latn-BA");


export const InvitationsTable = () => {
    const [pendingIds, setPendingIds] = useState<Set<string>>(new Set());
    const [revokeTarget, setRevokeTarget] = useState<{
        id: string;
        label: string;
    } | null>(null);

    const { data: invitations, isLoading, isError } = useInvitations();
    const { mutate: resendInvitation } = useResendInvitation();
    const { mutate: revokeInvitation, isPending: isRevoking } = useRevokeInvitation();
    
    const setPending = (id: string, pending: boolean) => {
       setPendingIds((prev) => {
         const next = new Set(prev);
         if (pending) next.add(id);
         else next.delete(id);
         return next;
       });
    };

    const handleResend = (id: string) => {
        setPending(id, true);
        resendInvitation(id, { onSettled: () => setPending(id, false) });
    };

    const handleConfirmRevoke = () => {
        if (!revokeTarget) return;

        revokeInvitation(revokeTarget.id, {
            onSuccess: () => setRevokeTarget(null),
        });
    };


    return (
        <Card className="p-0">
           {/* Loading state */}
           {isLoading && (
             <div className="flex justify-center py-12">
                <Loader />
             </div>
           )}

           {/* Error state */}
           {isError && !isLoading && (
             <div className="py-12">
               <EmptyState 
                 title="Error loading invitations"
                 description="Try refreshing the page or try again later. "
                 />
             </div>
           )}

           {/* Empty state */}
           {!isLoading && !isError && invitations?.length === 0 && (
               <div className="py-12">
                 <EmptyState 
                   title="No pending invitations"
                   description="Invitations that are not accepted yet appear here."
                 />
               </div>
           )}

           {/* Table */}
           {!isLoading && !isError && invitations && invitations.length > 0 && (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Email</TableHead>
                    <TableHead>Gyms</TableHead>
                    <TableHead>Sent</TableHead>
                    <TableHead>Expires</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                   {invitations.map((invitation) => {
                     const isPending = pendingIds.has(invitation.id);

                     return (
                        <TableRow key={invitation.id}>
                          <TableCell className="font-medium">{invitation.email}</TableCell>

                          <TableCell>
                            <div className="flex flex-wrap gap-1.5">
                             {invitation.gyms.map((gym) => (
                              <Badge key={gym.id} variant="outline">
                                {gym.gymName}
                              </Badge>
                              ))}
                            </div>
                          </TableCell>

                          <TableCell className="text-muted-foreground">
                             {formatDate(invitation.createdAt)}
                          </TableCell>

                          <TableCell>
                            {invitation.expired ? (
                              <Badge variant="destructive">Expired</Badge>
                            ) : (
                              <span className="text-muted-foreground">
                                 {formatDate(invitation.expiresAt)}
                              </span>
                            )}
                          </TableCell>

                          <TableCell>
                            <div className="flex justify-end gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                disabled={isPending}
                                onClick={() => handleResend(invitation.id)}
                               >
                                 {invitation.expired ? "Send again" : "Resend"}
                              </Button> 
                              <Button
                                variant="outline"
                                size="sm"
                                disabled={isPending}
                                onClick={() => 
                                    setRevokeTarget({ id: invitation.id, label: invitation.email})
                                }
                                className="border-destructive/40 text-destructive hover:bg-destructive/10"
                               >
                                Revoke
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                     );
                   })}
                </TableBody>
            </Table>
           )}

           {/* Shared confirm dialog */}
           <ConfirmDialog 
              open={!!revokeTarget}
              onOpenChange={(open) => {
                if (!open) setRevokeTarget(null)
              }}
              title="Revoke invitation"
              description={`Revoke the invitation sent to "${revokeTarget?.label ?? ""}"? The link in the email stops working.`}
              confirmLabel="Revoke"
              pendingLabel="Revoking..."
              cancelLabel="Cancel"
              variant="destructive"
              isPending={isRevoking}
              onConfirm={handleConfirmRevoke}
           />
      </Card>
  )
    
}