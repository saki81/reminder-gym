import { Request, Response } from "express";
import { prisma } from "../lib/prisma.js";
import { getGymAccess } from "../utils/gymAccess.js";


export const getGymDashboard = async (req: Request, res: Response) => {
    try {
       const userId = req.user?.userId;

       if (!userId) {
         return res.status(401).json({message: "Unauthorized"});
       }

       const access = await getGymAccess(userId, {
          requestedGymId: req.header("x-gym-id"),
       });

       if (!access) {
         return res.status(403).json({message: "You do not have access to this gym"});
       }

       const { gymId } = access;

       const [
          totalEquipments,
          totalMaintenances,
          maintenaceCost,
       ] = await Promise.all([

          prisma.equipment.count({
            where: {
              gymId,
            },
          }),
          
          prisma.maintenance.count({
            where: {
              equipment: {
                gymId,
              },
            },
          }),

          prisma.maintenance.aggregate({
            where: {
              equipment: {
                gymId,
              },
            },
            _sum: {
              cost: true,
            },
          }),
        ]);

        return res.status(200).json({
           dashboard: {
              equipment: {
                total: totalEquipments,
              },

              maintenace: {
                total: totalMaintenances,
                totalCost: maintenaceCost._sum.cost ?? 0,
              },
           },
        });
    } catch (error) {
         console.error("getGymDashboard error:", error);

         return res.status(500).json({
         message: "Internal server error",
      });
    }
}


export const createGym = async (req:Request, res:Response) => {
    try {
       
       const userId = req.user?.userId;
       
       if (!userId) {
        return res.status(401).json({message: "Unauthorized"});
       }
      const gym = await prisma.$transaction(async (tx) => {
       const newGym = await tx.gym.create({
         data: {
            gymName: req.body.gymName,
            city: req.body.city,

            admins: {
                create: {
                    userId,
                    role: "OWNER",
                    isOwner: true
              },
            },
          },
        });
        // Create default categories for the new gym
        const defaultCategories = [
         "Cardio Machines",
         "Strength Machines",
         "Benches",
         "Free Weights",
         "Functional",
     ];

      await tx.category.createMany({
      data: defaultCategories.map((name) => ({
        name,
        gymId: newGym.id,
        isDefault: true,
      })),
    });

     // set active gym
     await tx.user.update({
        where: { id: userId },
        data: { activeGymId: newGym.id }
       });

        return newGym
      });

       return res.status(201).json({
        message: "Gym created successfully", gym
       })

    } catch (error) {
         return res.status(500).json({
           message: "Server error"
    });
  }
};



export const getMyGyms = async (req:Request, res:Response) => {
    try {
       const userId = req.user?.userId;

       if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
       }

       const gyms = await prisma.admin.findMany({
          where: {
            userId,
            gymId: { not: null },
            isActive: true,
          },
          include: {
            gym: true
          }
       });

       return res.status(200).json({
          gyms: gyms.map((g) => g.gym)
       })
        
    } catch (error) {
        return res.status(500).json({
           message: "Server error"
        })
    }
};


export const switchGym = async (req:Request, res:Response) => {
    try {
       const userId = req.user?.userId;
       const { gymId } = req.body;


       if (!userId) {
        return res.status(401).json({  message: "Unauthorized" })
       };

       const access = await prisma.admin.findFirst({
          where: {
            userId,
            gymId
          }
       });

       if (!access) {
         return res.status(403).json({ message: "No access to this gym"})
       }

       const gym = await prisma.gym.findUnique({
         where: { id: gymId },
         select: { isActive: true }
       });

       if (!gym || !gym.isActive) {
         return res.status(403).json({ message: "This gym is deactivated"})
       }

       await prisma.user.update({
           where: { id: userId },
           data: { activeGymId: gymId }
       });

       return res.status(200).json({
          message: "Gym switched successfully"
       })
    } catch (error: any) {
        return res.status(500).json({
          message: error.message
     });
    }
};


export const  updateGym = async(req:Request, res:Response) => {
    try {
        const userId = req.user?.userId;
        const gymId = req.params.gymId;

        if (!userId) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        // Owner or Global Admin
        const access = await prisma.admin.findFirst({
            where: {
              userId,
              OR: [
                {
                  gymId,
                  role: "OWNER"
                },
                {
                  role: "ADMIN",
                  gymId: null
                }
              ]
            },
        })

        if (!access) {
            return res.status(403).json({ message: "Not allowed "});
        };

        // Platform admin smije dirati i deaktiviran gym; OWNER ne smije
        if (access.gymId === gymId) {
          const existingGym = await prisma.gym.findUnique({
             where: { id: gymId },
             select: { isActive: true}
          });

          if (!existingGym || !existingGym.isActive) {
            return res.status(403).json({ message: "This gym is deactivated" });
          }
        }

        const gym = await prisma.gym.update({
            where: { id: gymId },
            data: req.body
        });

        return res.status(200).json({
            message: "Gym updated successfully", gym
        })
    } catch (error: any) {
        return res.status(500).json({
           message: error.message
    });
    }
}


export const deleteGym = async (req:Request, res:Response) => {
    try {
    const userId = req.user?.userId;
    const gymId = req.params.gymId;

    if (!userId) {
      return res.status(401).json({
        message: "Unauthorized"
      });
    }

    // OWNER ili GLOBAL ADMIN
    const access = await prisma.admin.findFirst({
      where: {
        userId,
        OR: [
          {
            gymId,
            role: "OWNER"
          },
          {
            role: "ADMIN",
            gymId: null
          }
        ]
      }
    });

    if (!access) {
      return res.status(403).json({
        message: "You cannot delete this gym"
      });
    }

     if (access.gymId === gymId) {
      const existingGym = await prisma.gym.findUnique({
        where: { id: gymId },
        select: { isActive: true },
      });

      if (!existingGym || !existingGym.isActive) {
        return res.status(403).json({ message: "This gym is deactivated" });
      }
    }

    await prisma.gym.delete({
      where: { id: gymId }
    });

    // fix active gym ako je obrisan
    const user = await prisma.user.findUnique({
      where: { id: userId }
    });

    if (user?.activeGymId === gymId) {
      const anotherGym = await prisma.admin.findFirst({
        where: {
          userId,
          gymId: { not: gymId }
        }
      });

      await prisma.user.update({
        where: { id: userId },
        data: {
          activeGymId: anotherGym?.gymId || null
        }
      });
    }

    return res.status(200).json({
      message: "Gym deleted successfully"
    });

  } catch (error: any) {
    return res.status(500).json({
      message: error.message
    });
  }
}