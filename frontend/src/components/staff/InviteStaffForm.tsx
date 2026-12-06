import { useForm, Controller, type UseFormSetError } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { GymCheckboxList } from "./GymCheckboxList";
import type { OwnedGym } from "@/types";
 
export type InviteStaffFormValues = {
  email: string;
  gymIds: string[];
};
 
type Props = {
  gyms: OwnedGym[];
  onSubmit: (
    data: InviteStaffFormValues,
    setError: UseFormSetError<InviteStaffFormValues>
  ) => void;
  isPending: boolean;
  onCancel?: () => void;
};


export const InviteStaffForm = ({ gyms, onSubmit, isPending, onCancel }: Props) => {
    const {
    register,
    handleSubmit,
    control,
    setError,
    formState: { errors },
  } = useForm<InviteStaffFormValues>({
    defaultValues: {
      email: "",
      // If the owner has only one gym, it is pre-selected.
      gymIds: gyms.length === 1 ? [gyms[0].id] : [],
    },
  });


   return (
      <form
        onSubmit={handleSubmit((data) => onSubmit(data, setError))}
        noValidate
        className="space-y-4"
      >
        <div className="space-y-1.5">
          <Label htmlFor="email">Email</Label>
          <Input 
            id="email"
            type="email"
            placeholder="e.g. worker@example.com"
            aria-invalid={!!errors.email}
            {...register("email")}
          />
          {errors.email && (
            <p className="text-xs text-destructive">{errors.email.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label>Gyms</Label>
          <Controller 
             name="gymIds"
             control={control}
             render={({ field }) => (
               <GymCheckboxList 
                  gyms={gyms}
                  value={field.value}
                  onChange={field.onChange}
                  disabled={isPending}
                />
              )}
             />
             {errors.gymIds && (
                <p className="text-xs text-destructive">{errors.gymIds.message}</p>
             )}
        </div>

        <p className="text-xs text-muted-foreground">
           The worker receives an email with a link valid for 7 days. After
           accepting, they log in with their own email and password.
        </p>

        <div className="flex gap-2 pt-2">
          {onCancel && (
            <Button type="button" variant="outline" className="flex-1" onClick={onCancel}>
              Cancel
            </Button>
          )}
          <Button type="submit" className="flex-1" disabled={isPending}>
            {isPending ? (
               <span className="flex items-center gap-2">
                 <span className="size-4 rounded-full border-2 border-white/30 border-t-white animate-spin"/>
                  Sending...
               </span>
            ) : (
               "Send invitation"
            )}
          </Button>
        </div> 
      </form>
   );
};