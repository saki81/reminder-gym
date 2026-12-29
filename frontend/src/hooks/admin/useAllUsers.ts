import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { adminApi } from "@/api/adminApi";
import { mapAdminEntries } from "@/utils/mapAdminEntries";
import type { AdminUser, GetUsersParams } from "@/types/index";
 
export const useAllUsers = (params: GetUsersParams) => {
  return useQuery({
    queryKey: ["admin-users", "list", params],
    queryFn: async () => {
      const res = await adminApi.getUsers(params);
      const raw = res.data; 

      const users : AdminUser[] = raw.users.map((u) => ({
         id: u.id,
         email: u.email,
         name: u.name,
         isActive: u.isActive,
         emailVerified: u.emailVerified,
         activeGymId: u.activeGymId,
         createdAt: u.createdAt,
         updatedAt: u.updatedAt,
        ...mapAdminEntries(u.admins),
      }))

      return { users, pagination: raw.pagination}
    },
    placeholderData: keepPreviousData,
  });
};
 
