import { Router } from "express";
import { z } from "zod";
import { prisma } from "../config/prisma.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { toPublicUserRef } from "../utils/userRef.js";

export const equipmentRouter = Router();

const equipmentSchema = z.object({
  name: z.string().min(1),
  reference: z.string().optional(),
  code: z.string().optional(),
  location: z.string().optional(),
});

const equipmentEditSchema = z.object({
  name: z.string().min(1).optional(),
  reference: z.string().optional(),
  code: z.string().optional(),
  location: z.string().optional(),
  status: z.enum(["OPERATIONNEL", "EN_PANNE", "HORS_SERVICE"]).optional(),
});

const breakdownSchema = z.object({
  description: z.string().min(1),
});

const preventiveSchema = z.object({
  scheduledDate: z.coerce.date(),
  description: z.string().optional(),
});

const completeSchema = z.object({
  completedDate: z.coerce.date(),
  technician: z.string().optional(),
  actionsTaken: z.string().optional(),
  partsReplaced: z.string().optional(),
  notes: z.string().optional(),
});

function toPublicRecord(r) {
  return {
    id: r.id,
    type: r.type,
    status: r.status,
    scheduledDate: r.scheduledDate,
    completedDate: r.completedDate,
    description: r.description,
    technician: r.technician,
    actionsTaken: r.actionsTaken,
    partsReplaced: r.partsReplaced,
    notes: r.notes,
    recordedBy: toPublicUserRef(r.recordedBy),
    recordedAt: r.recordedAt,
  };
}

function toPublicEquipment(equipment) {
  return {
    id: equipment.id,
    name: equipment.name,
    reference: equipment.reference,
    code: equipment.code,
    location: equipment.location,
    status: equipment.status,
    createdBy: toPublicUserRef(equipment.createdBy),
    createdAt: equipment.createdAt,
    ...(equipment.maintenanceRecords && {
      maintenanceRecords: equipment.maintenanceRecords.map(toPublicRecord),
    }),
  };
}

const equipmentInclude = { createdBy: true };
const equipmentDetailInclude = {
  ...equipmentInclude,
  maintenanceRecords: { include: { recordedBy: true }, orderBy: { recordedAt: "desc" } },
};
const equipmentListInclude = {
  ...equipmentInclude,
  maintenanceRecords: {
    where: { status: { not: "TERMINEE" } },
    include: { recordedBy: true },
    orderBy: { recordedAt: "desc" },
  },
};

equipmentRouter.use(authenticate, authorize("USINE", "view"));

equipmentRouter.get("/", async (req, res) => {
  const equipment = await prisma.equipment.findMany({
    include: equipmentListInclude,
    orderBy: { name: "asc" },
  });
  res.json({ equipment: equipment.map(toPublicEquipment) });
});

equipmentRouter.get("/:id", async (req, res) => {
  const id = Number(req.params.id);
  const equipment = await prisma.equipment.findUnique({ where: { id }, include: equipmentDetailInclude });
  if (!equipment) {
    return res.status(404).json({ error: "Équipement introuvable" });
  }
  res.json({ equipment: toPublicEquipment(equipment) });
});

equipmentRouter.post("/", authorize("USINE", "edit"), async (req, res) => {
  const parsed = equipmentSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Données invalides" });
  }

  const equipment = await prisma.equipment.create({
    data: { ...parsed.data, createdById: req.user.id },
    include: equipmentInclude,
  });

  res.status(201).json({ equipment: toPublicEquipment(equipment) });
});

equipmentRouter.patch("/:id", authorize("USINE", "edit"), async (req, res) => {
  const id = Number(req.params.id);
  const parsed = equipmentEditSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Données invalides" });
  }

  const existing = await prisma.equipment.findUnique({ where: { id } });
  if (!existing) {
    return res.status(404).json({ error: "Équipement introuvable" });
  }

  const equipment = await prisma.equipment.update({
    where: { id },
    data: parsed.data,
    include: equipmentInclude,
  });

  res.json({ equipment: toPublicEquipment(equipment) });
});

equipmentRouter.delete("/:id", authorize("USINE", "edit"), async (req, res) => {
  const id = Number(req.params.id);

  const existing = await prisma.equipment.findUnique({
    where: { id },
    include: { maintenanceRecords: true },
  });
  if (!existing) {
    return res.status(404).json({ error: "Équipement introuvable" });
  }
  if (existing.maintenanceRecords.length > 0) {
    return res.status(400).json({ error: "Cet équipement a un historique de maintenance, suppression impossible" });
  }

  await prisma.equipment.delete({ where: { id } });
  res.status(204).end();
});

equipmentRouter.post("/:id/breakdown", authorize("USINE", "edit"), async (req, res) => {
  const id = Number(req.params.id);
  const parsed = breakdownSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Données invalides" });
  }

  const existing = await prisma.equipment.findUnique({ where: { id } });
  if (!existing) {
    return res.status(404).json({ error: "Équipement introuvable" });
  }
  if (existing.status === "EN_PANNE") {
    return res.status(400).json({ error: "Cet équipement est déjà déclaré en panne" });
  }

  const equipment = await prisma.$transaction(async (tx) => {
    await tx.maintenanceRecord.create({
      data: {
        equipmentId: id,
        type: "CURATIVE",
        status: "EN_COURS",
        description: parsed.data.description,
        recordedById: req.user.id,
      },
    });

    return tx.equipment.update({
      where: { id },
      data: { status: "EN_PANNE" },
      include: equipmentDetailInclude,
    });
  });

  res.status(201).json({ equipment: toPublicEquipment(equipment) });
});

equipmentRouter.post("/:id/preventive", authorize("USINE", "edit"), async (req, res) => {
  const id = Number(req.params.id);
  const parsed = preventiveSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Données invalides" });
  }

  const existing = await prisma.equipment.findUnique({ where: { id } });
  if (!existing) {
    return res.status(404).json({ error: "Équipement introuvable" });
  }

  await prisma.maintenanceRecord.create({
    data: {
      equipmentId: id,
      type: "PREVENTIVE",
      status: "PLANIFIEE",
      scheduledDate: parsed.data.scheduledDate,
      description: parsed.data.description,
      recordedById: req.user.id,
    },
  });

  const equipment = await prisma.equipment.findUnique({ where: { id }, include: equipmentDetailInclude });
  res.status(201).json({ equipment: toPublicEquipment(equipment) });
});

equipmentRouter.patch("/maintenance-records/:recordId/complete", authorize("USINE", "edit"), async (req, res) => {
  const recordId = Number(req.params.recordId);
  const parsed = completeSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Données invalides" });
  }

  const existing = await prisma.maintenanceRecord.findUnique({ where: { id: recordId } });
  if (!existing) {
    return res.status(404).json({ error: "Fiche de maintenance introuvable" });
  }
  if (existing.status === "TERMINEE") {
    return res.status(400).json({ error: "Cette intervention est déjà clôturée" });
  }

  const equipment = await prisma.$transaction(async (tx) => {
    await tx.maintenanceRecord.update({
      where: { id: recordId },
      data: {
        status: "TERMINEE",
        completedDate: parsed.data.completedDate,
        technician: parsed.data.technician,
        actionsTaken: parsed.data.actionsTaken,
        partsReplaced: parsed.data.partsReplaced,
        notes: parsed.data.notes,
      },
    });

    return tx.equipment.update({
      where: { id: existing.equipmentId },
      data: existing.type === "CURATIVE" ? { status: "OPERATIONNEL" } : {},
      include: equipmentDetailInclude,
    });
  });

  res.json({ equipment: toPublicEquipment(equipment) });
});
