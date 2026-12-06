import type { UseFormSetError } from "react-hook-form";
import { FormDialog } from "@/components/shared/FormDialog";
import {
  InviteStaffForm,
  type InviteStaffFormValues,
} from "@/components/staff/InviteStaffForm";
import { useInviteStaff } from "@/hooks/staff/useInviteStaff";
import { applyFieldErrors } from "@/hooks/shared/useFieldErrors";
import type { OwnedGym } from "@/types";


interface InviteStaffDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    gyms: OwnedGym[]
}


export const InviteStaffDialog = ({ open, gyms, onOpenChange }: InviteStaffDialogProps) => {
    const inviteStaff = useInviteStaff();

    const handleSubmit = (
      data: InviteStaffFormValues,
      setError: UseFormSetError<InviteStaffFormValues>
    ) => {
      inviteStaff.mutate(
        { email: data.email, gymIds: data.gymIds },
        { 
           onSuccess: () => onOpenChange(false),
           onError: (error) => applyFieldErrors(error, setError),
        }
      );
    };


    return (
        
        <FormDialog
          open={open}
          onOpenChange={onOpenChange}
          title="Invite staff"
          description="Send an email invitation to a worker and choose which gyms they can access."
        >
          {/* The form is cleared each time it is reopened.*/}
          <InviteStaffForm 
            key={open ? "open" : "closed"}
            gyms={gyms}
            onSubmit={handleSubmit}
            isPending={inviteStaff.isPending}
            onCancel={() => onOpenChange(false)}
          />
        </FormDialog>
    );
};