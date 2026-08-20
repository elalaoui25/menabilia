import { Router } from "express";
import { z } from "zod";
import { prisma } from "../config/prisma.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { toPublicRole } from "../utils/serialize.js";

export const rolesRouter = Router();

const MODULES = ["USINE", "DEPOT", "CLIENT", "ADMINISTRATION", "SAV"];

const permissionSchema = z.object({
  module: z.enum(MODULES),
  canView: z.boolean().default(true),
  canEdit: z.boolean().default(false),
});

const roleSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  isAdmin: z.boolean().default(false),
  permissions: z.array(permissionSchema).default([]),
});

const roleInclude = { permissions: true };

rolesRouter.use(authenticate, authorize("ADMINISTRATION", "view"));

rolesRouter.get("/", async (req, res) => {
  const roles = await prisma.role.findMany({ include: roleInclude, orderBy: { id: "asc" } });
  res.json({ roles: roles.map(toPublicRole) });
});

rolesRouter.post("/", authorize("ADMINISTRATION", "edit"), async (req, res) => {
  const parsed = roleSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Données invalides" });
  }
  const { name, description, isAdmin, permissions } = parsed.data;

  const existing = await prisma.role.findUnique({ where: { name } });
  if (existing) {
    return res.status(409).json({ error: "Ce rôle existe déjà" });
  }

  const role = await prisma.role.create({
    data: {
      name,
      description,
      isAdmin,
      permissions: { create: permissions },
    },
    include: roleInclude,
  });

  res.status(201).json({ role: toPublicRole(role) });
});

rolesRouter.patch("/:id", authorize("ADMINISTRATION", "edit"), async (req, res) => {
  const id = Number(req.params.id);
  const parsed = roleSchema.partial().safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Données invalides" });
  }
  const { name, description, isAdmin, permissions } = parsed.data;

  const role = await prisma.role.update({
    where: { id },
    data: {
      ...(name !== undefined && { name }),
      ...(description !== undefined && { description }),
      ...(isAdmin !== undefined && { isAdmin }),
      ...(permissions !== undefined && {
        permissions: {
          deleteMany: {},
          create: permissions,
        },
      }),
    },
    include: roleInclude,
  });

  res.json({ role: toPublicRole(role) });
});

rolesRouter.delete("/:id", authorize("ADMINISTRATION", "edit"), async (req, res) => {
  const id = Number(req.params.id);
  await prisma.role.delete({ where: { id } });
  res.status(204).end();
});
