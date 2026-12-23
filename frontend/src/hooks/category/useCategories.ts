import { useQuery } from "@tanstack/react-query";
import { categoryApi } from "@/api/categoryApi"; 
import { useGym } from "../shared/useGym";
import type { Category } from "@/types";


export function useCategories() {
    const { currentGym } = useGym();

    return useQuery({
        queryKey: ["categories", currentGym?.id],
        queryFn: async () => {
            const res = await categoryApi.getCategories();
            return res.data.categories as Category[];
        },
        enabled: !!currentGym
    })
}