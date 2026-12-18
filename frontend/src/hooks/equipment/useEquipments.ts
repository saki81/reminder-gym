import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { equipmentApi } from "@/api/equipmentApi";
import { useGym } from "../shared/useGym";
import type { GetEquipmentsParams, GetEquipmentsResponse} from "@/types";


export function useEquipments(params?: GetEquipmentsParams) {
    const { currentGym } = useGym();

    return useQuery({

        queryKey: ["equipment", "list", currentGym?.id, params ?? null],
        queryFn: async () => {
            const res = await equipmentApi.getEquipments(params);
            return res.data as GetEquipmentsResponse;
        },
        enabled: !!currentGym,
        placeholderData: keepPreviousData,
    });
  }
