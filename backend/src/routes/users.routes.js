import { Router } from "express";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "../config/prisma.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { toPublicUser } from "../utils/serialize.js";

export const usersRouter = Router();

const userInclude = {
  roles: { include: { role: { include: { permissions: true } } } },
};

const createUserSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8, "8 caractères minimum"),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  roleIds: z.array(z.number().int()).default([]),
});

const updateUserSchema = z.object({
  firstName: z.string().min(1).optional(),
  lastName: z.string().min(1).optional(),
  isActive: z.boolean().optional(),
  roleIds: z.array(z.number().int()).optional(),
});

usersRouter.use(authenticate, authorize("ADMINISTRATION", "view"));

usersRouter.get("/", async (req, res) => {
  const users = await prisma.user.findMany({
    include: userInclude,
    orderBy: { createdAt: "asc" },
  });
  res.json({ users: users.map(toPublicUser) });
});

usersRouter.post("/", authorize("ADMINISTRATION", "edit"), async (req, res) => {
  const parsed = createUserSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Données invalides" });
  }
  const { email, password, firstName, lastName, roleIds } = parsed.data;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return res.status(409).json({ error: "Cet email est déjà utilisé" });
  }

  const hashed = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: {
      email,
      password: hashed,
      firstName,
      lastName,
      roles: { create: roleIds.map((roleId) => ({ roleId })) },
    },
    include: userInclude,
  });

  res.status(201).json({ user: toPublicUser(user) });
});

usersRouter.patch("/:id", authorize("ADMINISTRATION", "edit"), async (req, res) => {
  const id = Number(req.params.id);
  const parsed = updateUserSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Données invalides" });
  }
  const { firstName, lastName, isActive, roleIds } = parsed.data;

  const user = await prisma.user.update({
    where: { id },
    data: {
      ...(firstName !== undefined && { firstName }),
      ...(lastName !== undefined && { lastName }),
      ...(isActive !== undefined && { isActive }),
      ...(roleIds !== undefined && {
        roles: {
          deleteMany: {},
          create: roleIds.map((roleId) => ({ roleId })),
        },
      }),
    },
    include: userInclude,
  });

  res.json({ user: toPublicUser(user) });
});
