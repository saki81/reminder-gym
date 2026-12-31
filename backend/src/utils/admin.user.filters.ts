import { Prisma, AdminRole } from "@prisma/client";

interface AdminUserFilterParams {
    search?: string;
    status?: string;
    role?: string;
    gymId?: string;
    eligibleOwners?: string;
}

export const buildAdminUserFilters =({
    search,
    status,
    role,
    eligibleOwners,
    gymId,
}: AdminUserFilterParams): Prisma.UserWhereInput => {
    const where: Prisma.UserWhereInput = {};

    

    if (search) {
        where.OR = [
            {
              name: {
                contains: search,
                mode: "insensitive",
              },
            },
            {
              email: {
                contains: search,
                mode: "insensitive",
              }
            }
        ];
    }

    if (status === "active") {
        where.isActive = true;
    }

    if (status === "inactive") {
        where.isActive = false;
    }

    if (role || gymId) {
      where.admins = {
        some: {
          ...(role && {
            role: role as AdminRole,
          }),
          ...(gymId && {
            gymId,
          }),
        },
      };
    }

      if (eligibleOwners === "true") {
      where.AND = [
        { admins: { none: { role: "ADMIN" } } },
        {
          OR: [
            { admins: { some: { role: "OWNER" } } },
            { admins: { none: {} } },
          ],
        },
      ];
    }

    return where
}