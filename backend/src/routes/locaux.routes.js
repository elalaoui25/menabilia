import { Router } from "express";
import { z } from "zod";
import { prisma } from "../config/prisma.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { toPublicUserRef } from "../utils/userRef.js";

export const locauxRouter = Router();

const zoneSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
});

const zoneEditSchema = z.object({
  name: z.string().min(1).optional(),
  description: z.string().optional(),
});

function toPublicZone(z) {
  return {
    id: z.id,
    name: z.name,
    description: z.description,
    createdBy: toPublicUserRef(z.createdBy),
    createdAt: z.createdAt,
  };
}

const zoneInclude = { createdBy: true };

locauxRouter.use(authenticate, authorize("USINE", "view"));

locauxRouter.get("/zones", async (req, res) => {
  const zones = await prisma.zone.findMany({ include: zoneInclude, orderBy: { name: "asc" } });
  res.json({ zones: zones.map(toPublicZone) });
});

locauxRouter.post("/zones", authorize("USINE", "edit"), async (req, res) => {
  const parsed = zoneSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Données invalides" });
  }

  const zone = await prisma.zone.create({
    data: { ...parsed.data, createdById: req.user.id },
    include: zoneInclude,
  });

  res.status(201).json({ zone: toPublicZone(zone) });
});

locauxRouter.patch("/zones/:id", authorize("USINE", "edit"), async (req, res) => {
  const id = Number(req.params.id);
  const parsed = zoneEditSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Données invalides" });
  }

  const existing = await prisma.zone.findUnique({ where: { id } });
  if (!existing) {
    return res.status(404).json({ error: "Zone introuvable" });
  }

  const zone = await prisma.zone.update({ where: { id }, data: parsed.data, include: zoneInclude });
  res.json({ zone: toPublicZone(zone) });
});

locauxRouter.delete("/zones/:id", authorize("USINE", "edit"), async (req, res) => {
  const id = Number(req.params.id);
  const existing = await prisma.zone.findUnique({ where: { id } });
  if (!existing) {
    return res.status(404).json({ error: "Zone introuvable" });
  }

  const accessCount = await prisma.employeeZoneAccess.count({ where: { zoneId: id } });
  if (accessCount > 0) {
    return res.status(400).json({ error: "Cette zone est encore assignée à des employés, retirez d'abord leurs habilitations" });
  }

  await prisma.zone.delete({ where: { id } });
  res.status(204).end();
});
