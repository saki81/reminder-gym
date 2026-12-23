import { useMutation, useQueryClient } from "@tanstack/react-query";
import { equipmentApi } from "@/api/equipmentApi";
import { useToast } from "@/hooks/shared/useToast";
import { getErrorMessage } from "@/hooks/shared/useFieldErrors";
import type { EquipmentPayload } from "@/types";

export function useCreateEquipment() {
  const queryClient = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: (payload: EquipmentPayload) => equipmentApi.createEquipment(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["equipment"] });
      toast.success("Equipment created successfully");
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, "Failed to create equipment"));
    },
  });
}