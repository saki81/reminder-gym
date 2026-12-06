import { useState } from "react";
import { FormDialog } from "@/components/shared/FormDialog";
import { Button } from "@/components/ui/button";
import { GymCheckboxList } from "./GymCheckboxList";
import { useUpdateStaffGyms } from "@/hooks/staff/useUpdateStaffGyms";
import type { OwnedGym, StaffMember } from "@/types";

interface StaffAccessDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  member: StaffMember | null;
  gyms: OwnedGym[];
}

// Roditelj prosljeđuje `key` (npr. `access-${userId}`) da se izbor resetuje za svakog radnika
export const StaffAccessDialog = ({
  open,
  onOpenChange,
  member,
  gyms,
}: StaffAccessDialogProps) => {
  const updateStaffGyms = useUpdateStaffGyms();

  // Mijenja se samo pristup aktivnim teretanama (backend dozvoljava samo njih)
  const activeGymIds = gyms.filter((gym) => gym.isActive).map((gym) => gym.id);
  const initialGymIds = (member?.memberships ?? [])
    .map((membership) => membership.gymId)
    .filter((id) => activeGymIds.includes(id));

  const [selectedGymIds, setSelectedGymIds] = useState<string[]>(initialGymIds);

  const hasChanged =
    selectedGymIds.length !== initialGymIds.length ||
    selectedGymIds.some((id) => !initialGymIds.includes(id));

  const handleSave = () => {
    if (!member) return;

    updateStaffGyms.mutate(
      { userId: member.userId, payload: { gymIds: selectedGymIds } },
      { onSuccess: () => onOpenChange(false) }
    );
  };

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Edit gym access"
      description={`Choose which gyms ${member?.name ?? member?.email ?? "this worker"} can access.`}
    >
      <div className="space-y-4">
        <GymCheckboxList
          gyms={gyms}
          value={selectedGymIds}
          onChange={setSelectedGymIds}
          disabled={updateStaffGyms.isPending}
        />

        {selectedGymIds.length === 0 && (
          <p className="text-xs text-muted-foreground">
            Select at least one gym. To remove all access, use "Remove" instead.
          </p>
        )}

        <div className="flex gap-2 pt-2">
          <Button
            type="button"
            variant="outline"
            className="flex-1"
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button
            type="button"
            className="flex-1"
            disabled={
              updateStaffGyms.isPending || !hasChanged || selectedGymIds.length === 0
            }
            onClick={handleSave}
          >
            {updateStaffGyms.isPending ? "Saving…" : "Save changes"}
          </Button>
        </div>
      </div>
    </FormDialog>
  );
};