import { useMutation, useQueryClient } from "@tanstack/react-query";
import { equipmentApi } from "@/api/equipmentApi";
import { useToast } from "@/hooks/shared/useToast";
import { getErrorMessage } from "@/hooks/shared/useFieldErrors";
import type { EquipmentPayload } from "@/types";

export function useUpdateEquipment() {
  const queryClient = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: EquipmentPayload }) =>
      equipmentApi.updateEquipment(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["equipment"] });
      toast.success("Equipment updated successfully");
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, "Failed to update equipment"));
    },
  });
}