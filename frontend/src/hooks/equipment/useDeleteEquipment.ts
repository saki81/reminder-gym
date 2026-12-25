import { useMutation, useQueryClient } from "@tanstack/react-query";
import { equipmentApi } from "@/api/equipmentApi";
import { useToast } from "../shared/useToast";
import { getErrorMessage } from "../shared/useFieldErrors";


export function useDeleteEquipment() {
    const queryClient = useQueryClient();
    const toast = useToast();

    return useMutation({
        mutationFn: (id: string) => equipmentApi.deleteEquipment(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["equipment" ]});
           // deleting equipment also deletes is maintenance (Cascade)
            queryClient.invalidateQueries({ queryKey: ["maintenance" ]});
            toast.success("Equipment deleted successfully");
        },
        onError: (error) => {
            toast.error(getErrorMessage(error, "Failed to delete equipment"));
        },
    });
}