import type { UseFormSetError } from "react-hook-form";
import { FormDialog } from "@/components/shared/FormDialog";
import { applyFieldErrors } from "@/hooks/shared/useFieldErrors";
import { useCreateEquipment } from "@/hooks/equipment/useCreateEquipment";
import { useUpdateEquipment } from "@/hooks/equipment/useUpdateEquipment";
import type { Equipment, EquipmentPayload } from "@/types";
import {
  EquipmentForm,
  emptyEquipmentValues,
  toEquipmentFormValues,
  type EquipmentFormValues,
} from "./EquipmentForm";
 
interface EquipmentFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: "create" | "edit";
  equipment?: Equipment;
}

function buildPayload(data: EquipmentFormValues, mode: "create" | "edit"): EquipmentPayload {
   const optional = (value: string) => {
      const trimmed = value.trim();
      if (trimmed) return trimmed;
      return mode === "edit" ? "" : undefined;
   };
   const interval = data.serviceIntervalDays.trim();


   return {
      name: data.name.trim(),
      categoryId: data.categoryId,
      brand: optional(data.brand),
      model: optional(data.model),
      inventoryNumber: optional(data.inventoryNumber),
      serialNumber: optional(data.serialNumber),
      serviceIntervalDays: data.noServiceInterval
         ? null
         : interval === ""
           ? undefined
           : Number(interval),
   };
}


export function EquipmentFormDialog({
    open,
    onOpenChange,
    mode,
    equipment
}: EquipmentFormDialogProps) {
    const createEquipment = useCreateEquipment();
    const updateEquipment = useUpdateEquipment();

    const isPending = mode === "create" ? createEquipment.isPending : updateEquipment.isPending;

    const handleSubmit = (
        data: EquipmentFormValues,
        setError: UseFormSetError<EquipmentFormValues>,
    ) => {
        const payload = buildPayload(data, mode);
        const callbacks = {
            onSuccess: () => onOpenChange(false),
            onError: (error: unknown) => 
                applyFieldErrors(error, setError ),
        };

        if (mode === "create") {
            createEquipment.mutate(payload, callbacks);    
        }
        else if (equipment) {
            updateEquipment.mutate({ id: equipment.id, payload }, callbacks);
        }
     };


     return (
         <FormDialog
           open={open}
           onOpenChange={onOpenChange}
           title={mode === "create" ? "Add equipment" : "Edit equipment"}
           description={
           mode === "create"
             ? "Add a new piece of equipment to the current gym."
             : "Update the equipment details."
      }
    >
      <EquipmentForm
        mode={mode}
        defaultValues={
          mode === "edit" && equipment ? toEquipmentFormValues(equipment) : emptyEquipmentValues
        }
        onSubmit={handleSubmit}
        isPending={isPending}
        onCancel={() => onOpenChange(false)}
        submitLabel={mode === "create" ? "Create" : "Save changes"}
      />
    </FormDialog>
     );
}