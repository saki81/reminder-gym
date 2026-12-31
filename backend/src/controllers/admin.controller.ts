import { Request, Response } from "express";
import { buildAdminUserFilters } from "../utils/admin.user.filters.js";
import { buildAdminGymFilters } from "../utils/admin.gym.filters.js";
import { prisma } from "../lib/prisma.js";



// ADMIN dashboard statistic
export const getDashboard = async (req: Request, res: Response) => {
    try {
       const [
         totalUsers,
         activeUsers,
         inactiveUsers,
         totalGyms,
         activeGyms,
         inactiveGyms,
       ] = await Promise.all([

         prisma.user.count(),

         prisma.user.count({
           where: {
             isActive: true,
           },
         }),

         prisma.user.count({
           where: {
             isActive: false,
           }, 
         }),

         prisma.gym.count(),

         prisma.gym.count({
           where: {
             isActive: true,
           },
         }),

         prisma.gym.count({
           where: {
             isActive: false,
           },
         }),
       ]);

       return res.status(200).json({
          dashboard: {
            users: {
               total: totalUsers,
               active: activeUsers,
               inactive: inactiveUsers,
            },

            gyms: {
               total: totalGyms,
               active: activeGyms,
               inactive: inactiveGyms,
            },
          },
       });
    } catch (error) {
        console.error("getAdminDashboard error:", error);

        return res.status(500).json({
        message: "Internal server error",
    });
    }
};
// ADMIN users
export const getUsers = async (req: Request, res: Response) => {
    try {
       const page = Math.max(Number(req.query.page) || 1, 1);
       const limit = Math.min(Math.max(Number(req.query.limit) || 12, 1), 50);

       const skip = (page - 1) * limit;

       // filters
       const search = req.query.search?.toString().trim();
       const status = req.query.status?.toString().trim();
       const role = req.query.role?.toString().trim(); 
       const gymId = req.query.gymId?.toString().trim();
       const eligibleOwners = req.query.eligibleOwners?.toString().trim();

       const where = buildAdminUserFilters({
          search,
          status,
          role,
          gymId,
          eligibleOwners
       });

       const [users, total] = await Promise.all([
          prisma.user.findMany({
             where,

             skip,
             take: limit,

             orderBy: {
                createdAt: "desc",
             },

             select: {
               id: true,
               email: true,
               name: true,
               isActive: true,
               emailVerified: true,
               activeGymId: true,
               createdAt: true,
               updatedAt: true,

               admins: {
                select: {
                id: true,
                role: true,
                gymId: true,

                gym: {
                 select: {
                 id: true,
                 gymName: true,
                 city: true,
                },
              },
            },
          },
        },
      }),

      prisma.user.count({
         where,
      }),
     ]);

     const  totalPages = Math.ceil(total / limit);

     return res.status(200).json({
        users,

        pagination: {
            page,
            limit,
            total,
            totalPages,
            hasNextPage: page < totalPages,
            hasPreviousPage: page > 1,
        }
     })
    } catch (error) {
       console.error("getUsers error:", error);
       
       return res.status(500).json({ message: "Internal server error" });
    }
};

export const getUserById = async (req: Request, res: Response) => {
    try {
 
       const { id } = req.params;

       if (!id) {
         return res.status(400).json({
         message: "User ID is required",
      });
    }

        const user = await prisma.user.findUnique({
          where: {
          id,
         },

          select: {
           id: true,
           email: true,
           name: true,
           isActive: true,
           emailVerified: true,
           emailVerifiedAt: true,
           activeGymId: true,
           createdAt: true,
           updatedAt: true,

             admins: {
              select: {
              id: true,
              role: true,
              gymId: true,

              gym: {
               select: {
                id: true,
                gymName: true,
                city: true,
                createdAt: true,
              },
            },
          },
        },
      },
    });

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    return res.status(200).json({
      user,
    });

        
    } catch (error) {
       console.error("getUserById error:", error);

       return res.status(500).json({
         message: "Internal server error",
      });  
    }
};

export const activateUser = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({message: "User id is required"})
    }

    const user = await prisma.user.findUnique({
      where: {
        id,
      },
      select: {
        id: true,
        isActive: true,
      },
    });

    if (!user) {
      return res.status(404).json({message: "User not found"});
    }

    if (user.isActive) {
      return res.status(400).json({message: "User is already active"});
    }

    const updatedUser = await prisma.user.update({
      where: {
        id,
      },
      data: {
        isActive: true,
      },
      select: {
        id: true,
        email: true,
        name: true,
        isActive: true,
        emailVerified: true,
      },
    });

    return res.status(200).json({
      message: "User activated successfully",
      user: updatedUser,
    });



  } catch (error) {
       console.error("activateUser error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

export const deactivateUser = async (req: Request,res: Response) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({
        message: "User ID is required",
      });
    }

    const user = await prisma.user.findUnique({
      where: {
        id,
      },
      select: {
        id: true,
        isActive: true,
      },
    });

    if (!user) {
      return res.status(404).json({ message: "User not found",});
    }

    if (!user.isActive) {
      return res.status(400).json({ message: "User is already inactive", });
    }

    const updatedUser = await prisma.user.update({
      where: {
        id,
      },
      data: {
        isActive: false,
      },
      select: {
        id: true,
        email: true,
        name: true,
        isActive: true,
        emailVerified: true,
      },
    });

    return res.status(200).json({
      message: "User deactivated successfully",
      user: updatedUser,
    });

  } catch (error) {
    console.error("deactivateUser error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

export const deleteUser = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({message: "User ID is required",})
    }

    const user = await prisma.user.findUnique({
      where: {
        id,
      },
      select: {
        id: true,
        email: true,
        name: true,
        isActive: true,
      },
    });

    if (!user) {
      return res.status(404).json({message: "User not found"});
    }

    const adminRoles = await prisma.admin.findMany({
      where: { userId: id },
      select: { role: true}
    });

    if (adminRoles.some((r) => r.role === "ADMIN")) {
      return res.status(409).json({
        message: "Platform admin cannot be deleted",
      });
    }

    if (adminRoles.some((r) => r.role === "OWNER")) {
      return res.status(409).json({
        message: "User owns a gym. Deactivate the user instead.",
      });
    }


     await prisma.user.delete({
      where: {
        id,
      },
    });

    return res.status(200).json({
      message: "User deleted successfully",
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
      },
    });
  } catch (error) {
      console.error("deleteUser error:", error);

      return res.status(500).json({
      message: "Internal server error",
    });
  }
};
// ADMIN Gyms
export const getGyms = async (req: Request, res: Response) => {
  try {
       const page = Math.max(Number(req.query.page) || 1,1);

       const limit = Math.min(Math.max(Number(req.query.limit) || 12, 1), 50);

       const skip = (page - 1) * limit;


       const search = req.query.search?.toString().trim();
       const city = req.query.city?.toString().trim();
       const status = req.query.status?.toString();

       const where = buildAdminGymFilters({
        search,
        city,
        status,
       });

       const [gyms, total] = await Promise.all([
      
      prisma.gym.findMany({
        where,

        skip,
        take: limit,

        orderBy: {
          createdAt: "desc",
        },

        select: {
          id: true,
          gymName: true,
          city: true,
          isActive: true,
          createdAt: true,

          admins: {
            where: {
              role: "OWNER",
              isOwner: true,
            },
            select: {
              user: {
                select: {
                  id: true,
                  name: true,
                  email: true,
                },
              },
            },
          },

          _count: {
            select: {
              admins: true,
              equipments: true,
              categories: true,
              maintenances: true,
            },
          },
        },
      }),

       prisma.gym.count({
        where,
      }),
    ]);

     const totalPages = Math.ceil(total / limit);

      return res.status(200).json({
        gyms,
        pagination: {
          page,
          limit,
          total,
          totalPages,
        },
      });


  } catch (error) {
      console.error("getGyms error:", error);

      return res.status(500).json({
      message: "Internal server error",
    });
  }
};

export const getGymById = async (req: Request, res: Response) => {
  try {
     const { id } = req.params;

    if (!id) {
      return res.status(400).json({
        message: "Gym ID is required",
      });
    }

    const [gym, staffTotal, staffActive] = await Promise.all([
      prisma.gym.findUnique({
      where: {
        id,
      },

      select: {
        id: true,
        gymName: true,
        city: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,

        admins: {
          where: { role: "OWNER", isOwner: true },

          select: {
            userId: true,
            user: { select: { id: true, name: true,  email: true, } },
          },
        },

        _count: {
          select: {
            admins: true,
            equipments: true,
            categories: true,
            maintenances: true,
          },
        },
      },
    }),
    prisma.admin.count({ where: { gymId: id, role: "STAFF" } }),
    prisma.admin.count({ where: { gymId: id, role: "STAFF", isActive: true } }),
  ]);

     if (!gym) {
      return res.status(404).json({
        message: "Gym not found",
      });
    }

    return res.status(200).json({
      gym: { ...gym, staff: { total: staffTotal, active: staffActive} },
    });
  } catch (error) {
    console.error("getGymById error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

export const createGym = async (req: Request, res: Response) => {
  try {
        const { gymName, city, ownerId } = req.body;

        const owner = await prisma.user.findUnique({
          where: {
           id: ownerId,
          },
         select: {
         id: true,
         isActive: true,
        },
      });

      if(!owner) {
        return res.status(404).json({ message: "Owner user not found" });
      }

      if (!owner.isActive) {
        return res.status(400).json({ message: "Owner user is active" });
      }

      const ownerRoles = await prisma.admin.findMany({
        where: { userId: ownerId },
        select: { role: true },
      });

       const isPlatformAdmin = ownerRoles.some((r) => r.role === "ADMIN");
       const isStaffOnly =
          ownerRoles.length > 0 && !ownerRoles.some((r) => r.role === "OWNER");

      if (isPlatformAdmin || isStaffOnly) {
        return res.status(400).json({
        message: "This user cannot be a gym owner",
      });
    }

     if (!owner) {
      return res.status(404).json({
        message: "Owner user not found",
      });
    }

    if (!owner.isActive) {
      return res.status(400).json({
        message: "Owner user is inactive",
      });
    }

     const gym = await prisma.$transaction(async (tx) => {

      const newGym = await tx.gym.create({
        data: {
          gymName,
          city,

          admins: {
            create: {
              userId: ownerId,
              role: "OWNER",
              isOwner: true,
            },
          },
        },
      });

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

      await tx.user.updateMany({
         where: { id: ownerId, activeGymId: null },
         data: { activeGymId: newGym.id },
      })


      return newGym;
    });
      
      return res.status(201).json({
      message: "Gym created successfully",
      gym,
    });

  } catch (error) {
      console.error("createGym error:", error);

      return res.status(500).json({
      message: "Internal server error",
    });
  }
};

export const updateGym = async (req: Request, res: Response) => {
  try {
     const { id } = req.params;

     if (!id) {
      return res.status(400).json({ message: "Gym ID is reqired"});
     }

     const { gymName, city } = req.body;

     const existingGym = await prisma.gym.findUnique({
      where: {
        id,
      },

      select: {
        id: true,
      },
     });

     if (!existingGym) {
      return res.status(404).json({ message: "Gym nnot found" });
     }

     const data: { gymName?: string; city?: string } = {};

     if (gymName !== undefined) {
      data.gymName = gymName.trim();
     }

     if (city !== undefined) {
      data.city = city.trim();
     }

     if (Object.keys(data).length === 0) {
      return res.status(400).json({ message: "No data to update" });
     }

     const updateGym = await prisma.gym.update({
        where: {
          id,
        },

        data,

        select: {
           id: true,
           gymName: true,
           city: true,
           isActive: true,
           createdAt: true,

           _count: {
             select: {
               admins: true,
               equipments: true,
               categories: true,
               maintenances: true,
             },
           },
        },
     });

     return res.status(200).json({
         message: "Gym updated successfully",
         gym: updateGym,
     })

  } catch (error) {
       console.error("updateGym error:", error);

       return res.status(500).json({
       message: "Internal server error",
    });
  
  }
};

export const activateGym = async (req: Request, res: Response) => {
    try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({
        message: "Gym ID is required",
      });
    }

    const existingGym = await prisma.gym.findUnique({
      where: {
        id,
      },

      select: {
        id: true,
        isActive: true,
      },
    });

    if (!existingGym) {
      return res.status(404).json({
        message: "Gym not found",
      });
    }

    if (existingGym.isActive) {
      return res.status(400).json({
        message: "Gym is already active",
      });
    }

    const gym = await prisma.gym.update({
      where: {
        id,
      },

      data: {
        isActive: true,
      },

      select: {
        id: true,
        gymName: true,
        city: true,
        isActive: true,
       
      },
    });

    return res.status(200).json({
      message: "Gym activated successfully",
      gym: gym,
    });
  } catch (error) {
    console.error("activateGym error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  } 
};

export const deactivateGym = async (req: Request, res:Response) => {
   try {
      const { id } = req.params;

      if (!id) {
        return res.status(400).json({message: "Gym ID is required"});
      }

      const existingGym = await prisma.gym.findUnique({
        where: {
          id,
        },
        select: {
          id: true,
          isActive: true,
        },
      });

      if (!existingGym) {
        return res.status(404).json({message: "Gym not found"});
      }

      if (!existingGym.isActive) {
        return res.status(400).json({message: "Gym is already inactive"});
      }

      const gym = await prisma.gym.update({
        where: {
          id,
        },
        data: {
          isActive: false,
        },
        select: {
          id: true,
          gymName: true,
          city: true,
          isActive: true,
       
        },
      });

      return res.status(200).json({
         message: "Gym deactivated successfully",
         gym: gym,
      })


   } catch (error) {
       console.error("deactivateGym error:", error);

      return res.status(500).json({
       message: "Internal server error",
    });
   }
};

export const deleteGym = async (req: Request, res: Response) => {
   try {
      const { id } = req.params;

      if (!id) {
         return res.status(400).json({message: "Gym ID is required"});
      }

      const existingGym = await prisma.gym.findUnique({
        where: {
          id,
        },
        select: {
          id: true,
          gymName: true,
        },
      });

      if (!existingGym) {
        return res.status(404).json({message: "Gym not found"});
      }

      await prisma.gym.delete({
        where: {
          id,
        },
      });

      return res.status(200).json({
          message: "Gym deleted successfully",
          gymId: existingGym.id,
      })
    
   } catch (error) {
      console.error("deleteGym error:", error);

      return res.status(500).json({
      message: "Internal server error",
    });
   }
};