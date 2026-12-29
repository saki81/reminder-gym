import type { AdminUserAdminEntryRaw, AdminUserGymAccess } from "@/types";


export const mapAdminEntries = (admins: AdminUserAdminEntryRaw[]) => {
    const gyms: AdminUserGymAccess[] = admins.flatMap((entry) => 
        entry.gym ? [{ ...entry.gym, role: entry.role }] : []
    );


    const isPlatformAdmin = admins.some((entry) =>
        entry.gymId === null && entry.role === "ADMIN"
    );


    return { gyms, isPlatformAdmin };
};