import { useQuery } from "@tanstack/react-query";
import { equipmentApi } from "@/api/equipmentApi";
import { useGym } from "../shared/useGym";
import type { Equipment } from "@/types";


export function useEquipments() {
    const { currentGym } = useGym();

    return useQuery({

        queryKey: ["equipment", currentGym?.id],
        queryFn: async () => {
            const res = await equipmentApi.getEquipments();
            return res.data.equipments as Equipment[];
        },
        enabled: !!currentGym,
    });
  }
