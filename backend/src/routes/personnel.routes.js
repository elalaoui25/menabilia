import { Router } from "express";
import { z } from "zod";
import { prisma } from "../config/prisma.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { toPublicUserRef } from "../utils/userRef.js";

export const personnelRouter = Router();

const HEALTH_STATUSES = ["APTE", "INAPTE", "APTE_AVEC_RESERVES"];
const GMP_LEVELS = ["INTERDIT", "FORME", "SOUS_SUPERVISION", "HABILITE_AUTONOME", "EXPERT_FORMATEUR"];
const EMPLOYEE_CATEGORIES = ["USINE", "ADMINISTRATION", "STOCK", "SAV", "COMMERCIAUX"];

const employeeSchema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  position: z.string().optional(),
  category: z.enum(EMPLOYEE_CATEGORIES).default("USINE"),
  startDate: z.coerce.date().optional(),
});

const employeeEditSchema = z.object({
  firstName: z.string().min(1).optional(),
  lastName: z.string().min(1).optional(),
  position: z.string().optional(),
  category: z.enum(EMPLOYEE_CATEGORIES).optional(),
  startDate: z.coerce.date().optional(),
  isActive: z.boolean().optional(),
});

const healthCheckSchema = z.object({
  checkDate: z.coerce.date(),
  status: z.enum(HEALTH_STATUSES),
  nextCheckDate: z.coerce.date().optional(),
  notes: z.string().optional(),
});

const trainingSchema = z.object({
  topic: z.string().min(1),
  trainingDate: z.coerce.date(),
  trainer: z.string().optional(),
  durationHours: z.coerce.number().positive().optional(),
  notes: z.string().optional(),
});

const habilitationSchema = z.object({
  equipmentId: z.coerce.number().int(),
  level: z.enum(GMP_LEVELS),
});

const zoneAccessSchema = z.object({
  zoneId: z.coerce.number().int(),
});

function toPublicHealthCheck(h) {
  return {
    id: h.id,
    checkDate: h.checkDate,
    status: h.status,
    nextCheckDate: h.nextCheckDate,
    notes: h.notes,
    recordedBy: toPublicUserRef(h.recordedBy),
    recordedAt: h.recordedAt,
  };
}

function toPublicTraining(t) {
  return {
    id: t.id,
    topic: t.topic,
    trainingDate: t.trainingDate,
    trainer: t.trainer,
    durationHours: t.durationHours,
    notes: t.notes,
    recordedBy: toPublicUserRef(t.recordedBy),
    recordedAt: t.recordedAt,
  };
}

function toPublicHabilitation(h) {
  return {
    id: h.id,
    equipment: h.equipment ? { id: h.equipment.id, name: h.equipment.name, code: h.equipment.code } : null,
    level: h.level,
    createdBy: toPublicUserRef(h.createdBy),
    createdAt: h.createdAt,
  };
}

function toPublicZoneAccess(z) {
  return {
    id: z.id,
    zone: z.zone ? { id: z.zone.id, name: z.zone.name } : null,
    createdBy: toPublicUserRef(z.createdBy),
    createdAt: z.createdAt,
  };
}

function toPublicEmployee(e) {
  return {
    id: e.id,
    firstName: e.firstName,
    lastName: e.lastName,
    position: e.position,
    category: e.category,
    startDate: e.startDate,
    isActive: e.isActive,
    createdBy: toPublicUserRef(e.createdBy),
    createdAt: e.createdAt,
    ...(e.healthChecks && { healthChecks: e.healthChecks.map(toPublicHealthCheck) }),
    ...(e.trainings && { trainings: e.trainings.map(toPublicTraining) }),
    ...(e.equipmentHabilitations && { equipmentHabilitations: e.equipmentHabilitations.map(toPublicHabilitation) }),
    ...(e.zoneAccess && { zoneAccess: e.zoneAccess.map(toPublicZoneAccess) }),
    ...(e.lastHealthCheck !== undefined && {
      lastHealthCheck: e.lastHealthCheck ? toPublicHealthCheck(e.lastHealthCheck) : null,
    }),
  };
}

const employeeInclude = { createdBy: true };
const employeeListInclude = {
  ...employeeInclude,
  healthChecks: { include: { recordedBy: true }, orderBy: { checkDate: "desc" }, take: 1 },
};
const employeeDetailInclude = {
  ...employeeInclude,
  healthChecks: { include: { recordedBy: true }, orderBy: { checkDate: "desc" } },
  trainings: { include: { recordedBy: true }, orderBy: { trainingDate: "desc" } },
  equipmentHabilitations: { include: { equipment: true, createdBy: true }, orderBy: { createdAt: "desc" } },
  zoneAccess: { include: { zone: true, createdBy: true }, orderBy: { createdAt: "desc" } },
};

personnelRouter.use(authenticate, authorize(["USINE", "DEPOT", "SAV"], "view"));

personnelRouter.get("/", async (req, res) => {
  const category = req.query.category;
  const employees = await prisma.employee.findMany({
    where: category && EMPLOYEE_CATEGORIES.includes(category) ? { category } : undefined,
    include: employeeListInclude,
    orderBy: [{ isActive: "desc" }, { lastName: "asc" }],
  });
  res.json({
    employees: employees.map((e) =>
      toPublicEmployee({ ...e, lastHealthCheck: e.healthChecks[0] ?? null, healthChecks: undefined })
    ),
  });
});

personnelRouter.get("/:id", async (req, res) => {
  const id = Number(req.params.id);
  const employee = await prisma.employee.findUnique({ where: { id }, include: employeeDetailInclude });
  if (!employee) {
    return res.status(404).json({ error: "Employé introuvable" });
  }
  res.json({ employee: toPublicEmployee(employee) });
});

personnelRouter.post("/", authorize("USINE", "edit"), async (req, res) => {
  const parsed = employeeSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Données invalides" });
  }

  const employee = await prisma.employee.create({
    data: { ...parsed.data, createdById: req.user.id },
    include: employeeInclude,
  });

  res.status(201).json({ employee: toPublicEmployee(employee) });
});

personnelRouter.patch("/:id", authorize("USINE", "edit"), async (req, res) => {
  const id = Number(req.params.id);
  const parsed = employeeEditSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Données invalides" });
  }

  const existing = await prisma.employee.findUnique({ where: { id } });
  if (!existing) {
    return res.status(404).json({ error: "Employé introuvable" });
  }

  const employee = await prisma.employee.update({
    where: { id },
    data: parsed.data,
    include: employeeInclude,
  });

  res.json({ employee: toPublicEmployee(employee) });
});

personnelRouter.post("/:id/health-checks", authorize("USINE", "edit"), async (req, res) => {
  const id = Number(req.params.id);
  const parsed = healthCheckSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Données invalides" });
  }

  const existing = await prisma.employee.findUnique({ where: { id } });
  if (!existing) {
    return res.status(404).json({ error: "Employé introuvable" });
  }

  await prisma.employeeHealthCheck.create({
    data: { employeeId: id, ...parsed.data, recordedById: req.user.id },
  });

  const employee = await prisma.employee.findUnique({ where: { id }, include: employeeDetailInclude });
  res.status(201).json({ employee: toPublicEmployee(employee) });
});

personnelRouter.post("/:id/habilitations", authorize("USINE", "edit"), async (req, res) => {
  const id = Number(req.params.id);
  const parsed = habilitationSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Données invalides" });
  }

  const existing = await prisma.employee.findUnique({ where: { id } });
  if (!existing) {
    return res.status(404).json({ error: "Employé introuvable" });
  }

  await prisma.employeeEquipmentHabilitation.upsert({
    where: { employeeId_equipmentId: { employeeId: id, equipmentId: parsed.data.equipmentId } },
    create: { employeeId: id, equipmentId: parsed.data.equipmentId, level: parsed.data.level, createdById: req.user.id },
    update: { level: parsed.data.level, createdById: req.user.id },
  });

  const employee = await prisma.employee.findUnique({ where: { id }, include: employeeDetailInclude });
  res.status(201).json({ employee: toPublicEmployee(employee) });
});

personnelRouter.delete("/habilitations/:habilitationId", authorize("USINE", "edit"), async (req, res) => {
  const habilitationId = Number(req.params.habilitationId);
  const existing = await prisma.employeeEquipmentHabilitation.findUnique({ where: { id: habilitationId } });
  if (!existing) {
    return res.status(404).json({ error: "Habilitation introuvable" });
  }

  await prisma.employeeEquipmentHabilitation.delete({ where: { id: habilitationId } });
  const employee = await prisma.employee.findUnique({ where: { id: existing.employeeId }, include: employeeDetailInclude });
  res.json({ employee: toPublicEmployee(employee) });
});

personnelRouter.post("/:id/zone-access", authorize("USINE", "edit"), async (req, res) => {
  const id = Number(req.params.id);
  const parsed = zoneAccessSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Données invalides" });
  }

  const existing = await prisma.employee.findUnique({ where: { id } });
  if (!existing) {
    return res.status(404).json({ error: "Employé introuvable" });
  }

  try {
    await prisma.employeeZoneAccess.create({
      data: { employeeId: id, zoneId: parsed.data.zoneId, createdById: req.user.id },
    });
  } catch (err) {
    if (err.code !== "P2002") throw err;
  }

  const employee = await prisma.employee.findUnique({ where: { id }, include: employeeDetailInclude });
  res.status(201).json({ employee: toPublicEmployee(employee) });
});

personnelRouter.delete("/zone-access/:accessId", authorize("USINE", "edit"), async (req, res) => {
  const accessId = Number(req.params.accessId);
  const existing = await prisma.employeeZoneAccess.findUnique({ where: { id: accessId } });
  if (!existing) {
    return res.status(404).json({ error: "Accès introuvable" });
  }

  await prisma.employeeZoneAccess.delete({ where: { id: accessId } });
  const employee = await prisma.employee.findUnique({ where: { id: existing.employeeId }, include: employeeDetailInclude });
  res.json({ employee: toPublicEmployee(employee) });
});

personnelRouter.post("/:id/trainings", authorize("USINE", "edit"), async (req, res) => {
  const id = Number(req.params.id);
  const parsed = trainingSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Données invalides" });
  }

  const existing = await prisma.employee.findUnique({ where: { id } });
  if (!existing) {
    return res.status(404).json({ error: "Employé introuvable" });
  }

  await prisma.employeeTraining.create({
    data: { employeeId: id, ...parsed.data, recordedById: req.user.id },
  });

  const employee = await prisma.employee.findUnique({ where: { id }, include: employeeDetailInclude });
  res.status(201).json({ employee: toPublicEmployee(employee) });
});
