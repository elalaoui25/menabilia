import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const ADMIN_EMAIL = process.env.SEED_ADMIN_EMAIL || "admin@menabilia.com";
const ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD || "Admin1234!";

async function main() {
  const adminRole = await prisma.role.upsert({
    where: { name: "Administrateur" },
    update: {},
    create: {
      name: "Administrateur",
      description: "Accès complet à toutes les rubriques",
      isAdmin: true,
    },
  });

  const baseRoles = [
    { name: "Usine", module: "USINE" },
    { name: "Dépôt", module: "DEPOT" },
    { name: "Client", module: "CLIENT" },
    { name: "SAV", module: "SAV" },
  ];

  for (const { name, module } of baseRoles) {
    const role = await prisma.role.upsert({
      where: { name },
      update: {},
      create: { name, description: `Accès à la rubrique ${name}` },
    });
    await prisma.roleModuleAccess.upsert({
      where: { roleId_module: { roleId: role.id, module } },
      update: {},
      create: { roleId: role.id, module, canView: true, canEdit: true },
    });
  }

  const hashed = await bcrypt.hash(ADMIN_PASSWORD, 10);
  const admin = await prisma.user.upsert({
    where: { email: ADMIN_EMAIL },
    update: {},
    create: {
      email: ADMIN_EMAIL,
      password: hashed,
      firstName: "Admin",
      lastName: "Menabilia",
      roles: { create: [{ roleId: adminRole.id }] },
    },
  });

  console.log("Seed terminé.");
  console.log(`Compte admin : ${admin.email} / mot de passe : ${ADMIN_PASSWORD}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
