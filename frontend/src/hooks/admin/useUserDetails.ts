import { useQuery } from "@tanstack/react-query";
import { adminApi } from "@/api/adminApi";
import { mapAdminEntries } from "@/utils/mapAdminEntries";
import type { AdminUserDetail } from "@/types/index";

export const useUserDetails = (id: string | null) => {
    return useQuery({
        queryKey: ["admin-users", "detail", id],
        queryFn: async () => {
            const res = await adminApi.getUserById(id as string);
            const raw = res.data.user;
             
            const user: AdminUserDetail = {
                id: raw.id,
                email: raw.email,
                name: raw.name,
                isActive: raw.isActive,
                emailVerified: raw.emailVerified,
                emailVerifiedAt: raw.emailVerifiedAt,
                activeGymId: raw.activeGymId,
                createdAt: raw.createdAt,
                updatedAt: raw.updatedAt,
                 ...mapAdminEntries(raw.admins),

            };

            return user
        },
        enabled: !!id,
    });
};