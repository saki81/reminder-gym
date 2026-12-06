
import { useState } from "react";
import { Input } from "@/components/ui/input";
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
import { StaffAccessDialog } from "./StaffAccessDialog";
 
import type { StaffMember } from "@/types";
import { useStaff } from "@/hooks/staff/useStaff";
import { useActivateStaff } from "@/hooks/staff/useActivateStaff";
import { useDeactivateStaff } from "@/hooks/staff/useDeactivateStaff";
import { useRemoveStaff } from "@/hooks/staff/useRemoveStaff";

type StaffStatus = "active" | "inactive" | "partial";


const getStatus = (member: StaffMember): StaffStatus => {
    const activeCount = member.memberships.filter((m) => m.isActive).length;

    if (activeCount === 0) return "inactive";
    if (activeCount === member.memberships.length) return "active";
     return "partial";
};

const STATUS_LABEL: Record<StaffStatus, string> = {
  active: "Active",
  inactive: "Inactive",
  partial: "Partially active",
};

export const StaffTable = () => {
  const [search, setSearch] = useState("");
  const [pendingIds, setPendingIds] = useState<Set<string>>(new Set());
  const [removeTarget, setRemoveTarget] = useState<{
    id: string;
    label: string;
  } | null>(null);
  const [accessTarget, setAccessTarget] = useState<StaffMember | null>(null);
 
  const { data, isLoading, isError } = useStaff();
  const { mutate: activateStaff } = useActivateStaff();
  const { mutate: deactivateStaff } = useDeactivateStaff();
  const { mutate: removeStaff, isPending: isRemoving } = useRemoveStaff();
 
  const gyms = data?.gyms ?? [];
 
  const query = search.trim().toLowerCase();
  const staff = (data?.staff ?? []).filter(
    (member) =>
      !query ||
      (member.name ?? "").toLowerCase().includes(query) ||
      member.email.toLowerCase().includes(query)
  );
 
  const setPending = (userId: string, pending: boolean) => {
    setPendingIds((prev) => {
      const next = new Set(prev);
      if (pending) next.add(userId);
      else next.delete(userId);
      return next;
    });
  };
 
  const toggleStaff = (member: StaffMember) => {
    setPending(member.userId, true);
 
    const mutate = getStatus(member) === "active" ? deactivateStaff : activateStaff;
    mutate(
      { userId: member.userId },
      { onSettled: () => setPending(member.userId, false) }
    );
  };
 
  const handleConfirmRemove = () => {
    if (!removeTarget) return;
 
    removeStaff(removeTarget.id, {
      onSuccess: () => setRemoveTarget(null),
    });
  };

    return (
         <Card className="p-0">
      {/* Filters */}
      <div className="flex flex-col gap-3 border-b p-4 sm:flex-row sm:items-center">
        <Input
          placeholder="Search by name or email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-xs"
        />
      </div>
 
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
            title="Error loading staff"
            description="Try refreshing the page or try again later."
          />
        </div>
      )}
 
      {/* Empty state */}
      {!isLoading && !isError && data && staff.length === 0 && (
        <div className="py-12">
          <EmptyState
            title={query ? "No staff found" : "No staff yet"}
            description={
              query
                ? "Try a different search term."
                : "Invite your first worker with the \"Invite staff\" button."
            }
          />
        </div>
      )}
 
      {/* Table */}
      {!isLoading && !isError && staff.length > 0 && (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Staff</TableHead>
              <TableHead>Gyms</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {staff.map((member) => {
              const status = getStatus(member);
              const isPending = pendingIds.has(member.userId);
 
              return (
                <TableRow key={member.userId}>
                  <TableCell>
                    <div className="font-medium">{member.name ?? "—"}</div>
                    <div className="text-xs text-muted-foreground">{member.email}</div>
                  </TableCell>
 
                  <TableCell>
                    <div className="flex flex-wrap gap-1.5">
                      {member.memberships.map((membership) => (
                        <Badge
                          key={membership.adminId}
                          variant={membership.isActive ? "outline" : "secondary"}
                        >
                          {membership.gymName}
                          {!membership.isActive && " (inactive)"}
                        </Badge>
                      ))}
                    </div>
                  </TableCell>
 
                  <TableCell>
                    <Badge variant={status === "active" ? "default" : "secondary"}>
                      {STATUS_LABEL[status]}
                    </Badge>
                  </TableCell>
 
                  <TableCell>
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={isPending}
                        onClick={() => setAccessTarget(member)}
                      >
                        Edit access
                      </Button>
 
                      {status === "active" ? (
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={isPending}
                          onClick={() => toggleStaff(member)}
                        >
                          Deactivate
                        </Button>
                      ) : (
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={isPending}
                          onClick={() => toggleStaff(member)}
                          className="border-green-300 text-green-700 hover:bg-green-50"
                        >
                          Activate
                        </Button>
                      )}
 
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={isPending}
                        onClick={() =>
                          setRemoveTarget({
                            id: member.userId,
                            label: member.name ?? member.email,
                          })
                        }
                        className="border-destructive/40 text-destructive hover:bg-destructive/10"
                      >
                        Remove
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      )}
 
      {/* Edit access dialog */}
      <StaffAccessDialog
        key={accessTarget ? `access-${accessTarget.userId}` : "closed"}
        open={!!accessTarget}
        onOpenChange={(open) => {
          if (!open) setAccessTarget(null);
        }}
        member={accessTarget}
        gyms={gyms}
      />
 
      {/* Shared confirm dialog */}
      <ConfirmDialog
        open={!!removeTarget}
        onOpenChange={(open) => {
          if (!open) setRemoveTarget(null);
        }}
        title="Remove staff member"
        description={`Remove "${removeTarget?.label ?? ""}" from your gyms? They lose access to your gyms, but their account is not deleted.`}
        confirmLabel="Remove"
        pendingLabel="Removing..."
        cancelLabel="Cancel"
        variant="destructive"
        isPending={isRemoving}
        onConfirm={handleConfirmRemove}
      />
    </Card>
    );
};
