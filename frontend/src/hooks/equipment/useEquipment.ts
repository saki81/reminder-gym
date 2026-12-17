import { useQuery } from "@tanstack/react-query";
import { equipmentApi } from "@/api/equipmentApi";
import { useGym } from "../shared/useGym";
import type { Equipment } from "@/types";



export function useEquipment(id: string | undefined) {
    const { currentGym } = useGym();

    return useQuery({

        queryKey: ["equipment", currentGym?.id, id],
        queryFn: async () => {
        const res = await equipmentApi.getEquipment(id!);
        return res.data.equipment as Equipment;
       },
        enabled: !!currentGym && !!id,
        retry: false,
    })
}