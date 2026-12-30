import "dotenv/config";
import { PrismaClient, AdminRole } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

const DEFAULT_CATEGORIES = [
  "Cardio Machines",
  "Strength Machines",
  "Benches",
  "Free Weights",
  "Functional",
];

// Platform admin: samo admin panel, BEZ teretane i bez activeGymId
async function seedPlatformAdmin() {
  const email = process.env.ADMIN_EMAIL;
  const rawPassword = process.env.ADMIN_PASSWORD;

  if (!email || !rawPassword) {
    throw new Error("ADMIN_EMAIL and ADMIN_PASSWORD must be set");
  }

  const adminUser = await prisma.user.upsert({
    where: { email },
    update: {},
    create: {
      email,
      password: await bcrypt.hash(rawPassword, 10),
      name: "Platform Admin",
      emailVerified: true,
      emailVerifiedAt: new Date(),
    },
  });

  // Jedini Admin red platform admina: role ADMIN, gymId null
  const existingPlatformAdmin = await prisma.admin.findFirst({
    where: {
      userId: adminUser.id,
      gymId: null,
      role: AdminRole.ADMIN,
    },
  });

  if (!existingPlatformAdmin) {
    await prisma.admin.create({
      data: {
        userId: adminUser.id,
        gymId: null,
        role: AdminRole.ADMIN,
      },
    });

    console.log("✅ Platform admin created");
  } else {
    console.log("ℹ️ Platform admin already exists");
  }
}

// Demo owner + teretana Maximus: samo u razvoju i samo ako su postavljeni OWNER_EMAIL i OWNER_PASSWORD
async function seedDemoOwner() {
  const email = process.env.OWNER_EMAIL;
  const rawPassword = process.env.OWNER_PASSWORD;

  if (!email || !rawPassword) {
    console.log("ℹ️ OWNER_EMAIL / OWNER_PASSWORD not set, demo owner skipped");
    return;
  }

  const owner = await prisma.user.upsert({
    where: { email },
    update: {},
    create: {
      email,
      password: await bcrypt.hash(rawPassword, 10),
      name: "Gym Owner",
      emailVerified: true,
      emailVerifiedAt: new Date(),
    },
  });

  // Idempotentno: ako owner već ima teretanu, ne pravi novu
  const ownerAccess = await prisma.admin.findFirst({
    where: {
      userId: owner.id,
      role: AdminRole.OWNER,
      gymId: { not: null },
    },
    select: { gymId: true },
  });

  let gymId = ownerAccess?.gymId ?? null;

  if (!gymId) {
    // id se ne zadaje: Prisma generiše pravi UUID
    const gym = await prisma.gym.create({
      data: {
        gymName: "Maximus",
        city: "Teslic",
        admins: {
          create: {
            userId: owner.id,
            role: AdminRole.OWNER,
            isOwner: true,
          },
        },
      },
    });

    await prisma.user.update({
      where: { id: owner.id },
      data: { activeGymId: gym.id },
    });

    gymId = gym.id;
    console.log("✅ Demo owner and gym Maximus created");
  } else {
    console.log("ℹ️ Demo owner already has a gym");
  }

  for (const name of DEFAULT_CATEGORIES) {
    await prisma.category.upsert({
      where: {
        gymId_name: {
          gymId,
          name,
        },
      },
      update: {
        isDefault: true,
      },
      create: {
        name,
        gymId,
        isDefault: true,
      },
    });
  }

  console.log("📦 Categories seeded");
}

async function main() {
  await seedPlatformAdmin();

  if (process.env.NODE_ENV === "production") {
    console.log("ℹ️ Production: demo owner and gym are not seeded");
  } else {
    await seedDemoOwner();
  }

  console.log("✅ Seed completed");
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });