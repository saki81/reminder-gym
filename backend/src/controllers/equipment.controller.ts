import { Request, Response } from "express";
import { Prisma } from "@prisma/client";
import { prisma } from "../lib/prisma.js";
import { getGymAccess } from "../utils/gymAccess.js";


const normalizeOptional = (value: unknown): string | null | undefined => {
    if (value === undefined) return undefined;
    if (typeof value !== "string") return null;
    return value.trim() || null;
}


export const createEquipment = async (req:Request, res: Response) => {
    try {

        const userId = req.user?.userId;

        if (!userId) {
            return res.status(401).json({ message: "Unauthorized" });
        }


        const gymAccess = await getGymAccess(userId, {
             minimumRole: "STAFF",
             requestedGymId: req.header("x-gym-id"),
        });

        if (!gymAccess) {
           return res.status(403).json({
             message: "Access denied",
         });
      }

        const { gymId } = gymAccess;

        const {
            name,
            serviceIntervalDays,
            categoryId
        } = req.body;

        const brand = normalizeOptional(req.body.brand);
        const model = normalizeOptional(req.body.model);
        const inventoryNumber = normalizeOptional(req.body.inventoryNumber);
        const serialNumber = normalizeOptional(req.body.serialNumber);

        // Category must belong to the same gym
        const category = await prisma.category.findFirst({
            where: {
                id: categoryId,
                gymId
            }
        });

        if (!category) {
            return res.status(404).json({ message: "Category not found "});
        }

        // Inventory number unique to gym
        if (inventoryNumber) {

            const existingEquipment  = await prisma.equipment.findFirst({
                where: {
                    gymId,
                    inventoryNumber
                }
            });

            if (existingEquipment) {
                return res.status(409).json({ message: "Inventory number already exists"});
            }
        }

        const equipment = await prisma.equipment.create({
             
            data: {
                name: typeof name === "string" ? name.trim() : name,
                brand,
                model,
                inventoryNumber,
                serialNumber,
                serviceIntervalDays,
                categoryId,

                gymId,
                userId
            },
            
           include: {
             category: {
               select: {
                 id: true,
                 name: true,
              },
            },
          },
        });

        return res.status(201).json({ message: "Equipment created successfully", equipment})
        
    } catch (error: any) {

        if (error?.code === "P2002") {
            return res.status(409).json({ message: "Inventory number aready exists" })
        }

         console.error("createEquipment error:", error);
        return res.status(500).json({ message: error.message})
    }
};

export const getEquipments = async (req:Request, res:Response) => {
    try {

        const userId = req.user?.userId;

        if (!userId) {
            return res.status(401).json({ message: "Unauthorized"})
        }
         
        const gymAccess = await getGymAccess(userId, {
          minimumRole: "STAFF",
          requestedGymId: req.header("x-gym-id"),
        });

        if (!gymAccess) {
          return res.status(403).json({
           message: "Access denied",
       });
     }

        const { gymId } = gymAccess;

        const search = typeof req.query.search === "string" ? req.query.search.trim().slice(0, 100) : "";

        const categoryId = typeof req.query.categoryId === "string" ? req.query.categoryId : "";

         
        const where: Prisma.EquipmentWhereInput = { gymId };

        if (categoryId) {
            where.categoryId = categoryId;
        }

        if (search) {
            where.OR = [
                { name: { contains: search, mode: "insensitive" } },
                { brand: { contains: search, mode: "insensitive" } },
                { model: { contains: search, mode: "insensitive" } },
                { inventoryNumber: { contains: search, mode: "insensitive" } },
                { serialNumber: { contains: search, mode: "insensitive" } },
            ];
        }

        const isPaginated = req.query.page !== undefined || req.query.limit !== undefined;

        const page = Math.max(parseInt(req.query.page as string) || 1, 1);
        const limit = Math.min(Math.max(parseInt(req.query.limit as string) || 12, 1), 50);

        const [equipments, total] = await Promise.all([     
            prisma.equipment.findMany({

              where,

              include: {
                category: true,
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true
                    }
                },
                _count: {
                    select: {
                        maintenances: true
                    }
                }

            },

            orderBy: [{ createdAt: "desc" }, { id: "asc" }],
            
            ...(isPaginated ? { skip: (page - 1) * limit, take: limit } : {})
        }),
        prisma.equipment.count({ where })
      ]);  

        return res.status(200).json({ 
            equipments,
            pagination: isPaginated
                ? { total, page, limit, totalPages: Math.max(Math.ceil(total / limit), 1)}
                : { total, page: 1, limit: total, totalPages: 1 }, 
        });

       
    } catch (error: any) {
         console.error("getEquipments error:", error);
        return res.status(500).json({ message: error.message})
    }
};

export const getEquipmentById = async (req:Request, res:Response) => {
       try {

           const userId = req.user?.userId;

           if (!userId) {
               return res.status(401).json({ message: "Unauthorized" });
           }

           const gymAccess = await getGymAccess(userId, {
               minimumRole: "STAFF",
               requestedGymId: req.header("x-gym-id"),
           });

           if (!gymAccess) {
               return res.status(403).json({ message: "Access denied" });
           }

           const { gymId } = gymAccess;
           const { equipmentId } = req.params;

           const equipment = await prisma.equipment.findFirst({
               where: {
                   id: equipmentId,
                   gymId
               },

               include: {
                   category: true,

                   user: {
                     select: {
                        id: true,
                        name: true,
                        email: true
                     }
                   },

                   _count: {
                      select: {
                        maintenances: true
                      }
                   }
               }
           });

           if (!equipment) {
            return res.status(404).json({ message: "Equipment not found" });
           }

           return res.status(200).json({ equipment });
        
       } catch (error: any) {
           console.error("getEquipmentById error:", error);
           return res.status(500).json({ message: error.message})
       }
};

export const updateEquipment = async (req:Request, res:Response) => {
      try {
          
         const userId = req.user?.userId;

         if (!userId) {
            return res.status(401).json({ message: "Unauthorized" });
         }

         const gymAccess = await getGymAccess(userId, {
            minimumRole: "STAFF",
            requestedGymId: req.header("x-gym-id"),
         });

         if (!gymAccess) {
            return res.status(403).json({ message: "Access denied" });
         };

         const { gymId } = gymAccess;
         const { equipmentId } = req.params;

         const existingEquipment = await prisma.equipment.findFirst({
            where: {
                id: equipmentId,
                gymId
            }
         });
         
          if (!existingEquipment) {
            return res.status(404).json({
                message: "Equipment not found"
            });
        }

        const {
           name,
           serviceIntervalDays,
           categoryId
        } = req.body;

        const brand = normalizeOptional(req.body.brand);
        const model = normalizeOptional(req.body.model);
        const inventoryNumber = normalizeOptional(req.body.inventoryNumber);
        const serialNumber = normalizeOptional(req.body.serialNumber);

        if (categoryId) {
          
             const category = await prisma.category.findFirst({
                where: {
                    id: categoryId,
                    gymId
                }
            });

            if (!category) {
                return res.status(404).json({
                    message: "Category not found"
                });
            }
        }

        if (inventoryNumber) {

            const equipmentWithInventory = await prisma.equipment.findFirst({
                where: {
                    gymId,
                    inventoryNumber,
                    NOT: {
                        id: equipmentId
                    }
                }
            });

            if (equipmentWithInventory) {
                return res.status(409).json({ message: "inventory number already exists"})
            }
        }

        const equipment = await prisma.equipment.update({

            where: {
               id: equipmentId
            },

            data: {
               name: typeof name === "string" ? name.trim() : name,
               brand,
               model,
               inventoryNumber,
               serialNumber,
               serviceIntervalDays,
               categoryId
            },

            include: {

                category: true,

                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true
                    }
                },

                _count: {
                    select: {
                        maintenances: true
                    }
                }
            }
        });

        return res.status(200).json({ message: "Equipment updated successfully", equipment})

      } catch (error: any) {
           if (error?.code === "P2002") {
              return res.status(409).json({ message: "Inventory number already exists" });
        }
        
           console.error("updateEquipment error:", error);
           return res.status(500).json({ message: error.message });
      }
};

export const deleteEquipment = async (req: Request, res: Response) => {
    try {

        const userId = req.user?.userId;

        if (!userId) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        const gymAccess = await getGymAccess(userId, {
            minimumRole: "OWNER",
            requestedGymId: req.header("x-gym-id"),
        });

        if (!gymAccess) {
            return res.status(403).json({ message: "Access denied" });
        }

        const { gymId } = gymAccess;
        const { equipmentId } = req.params;
        

        const equipment = await prisma.equipment.findFirst({
            where: {
                id: equipmentId,
                gymId
            }
        });

        if (!equipment) {
            return res.status(404).json({ message: "Equipment not found" });
        }

        await prisma.equipment.delete({
            where: {
                id: equipmentId
            }
        });

        return res.status(200).json({
            message: "Equipment deleted successfully"
        });

    } catch (error: any) {
        console.error("deleteEquipment error:", error);
        return res.status(500).json({ message: error.message });

    }
};
