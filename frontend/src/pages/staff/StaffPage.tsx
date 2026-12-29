import { useState } from 'react';
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StaffTable } from "@/components/staff/StaffTable";
import { InvitationsTable } from "@/components/staff/InvitationsTable";
import { InviteStaffDialog } from "@/components/staff/InviteStaffDialog";
import { useStaff } from "@/hooks/staff/useStaff";
import { useInvitations } from "@/hooks/staff/useInvitations";

export const StaffPage = () => {
  const [inviteOpen, setInviteOpen] = useState(false);

  // Isti upiti kao u tabelama (React Query ih dijeli), ovdje samo za dugme i brojač
  const { data: staffData } = useStaff();
  const { data: invitations } = useInvitations();

  const gyms = staffData?.gyms ?? [];
  const hasActiveGym = gyms.some((gym) => gym.isActive);
  const pendingCount = invitations?.length ?? 0;
  return (
     <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Staff</h1>
          <p className="text-sm text-muted-foreground">
            Invite workers and choose which of your gyms they can access.
          </p>
        </div>
 
        <Button size="sm" disabled={!hasActiveGym && hasActiveGym} onClick={() => setInviteOpen(true)}>
          <Plus size={14} className="mr-1.5" />
          Invite staff
        </Button>
      </div>
 
      <Tabs defaultValue="staff">
        <TabsList>
          <TabsTrigger value="staff">Staff</TabsTrigger>
          <TabsTrigger value="invitations">
            Invitations{pendingCount > 0 ? ` (${pendingCount})` : ""}
          </TabsTrigger>
        </TabsList>
 
        <TabsContent value="staff" className="mt-4">
          <StaffTable />
        </TabsContent>
 
        <TabsContent value="invitations" className="mt-4">
          <InvitationsTable />
        </TabsContent>
      </Tabs>
 
      <InviteStaffDialog
        open={inviteOpen}
        onOpenChange={setInviteOpen}
        gyms={gyms}
      />
    </div>
  )
}



