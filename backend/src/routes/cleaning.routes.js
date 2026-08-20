import { Router } from "express";
import { z } from "zod";
import { prisma } from "../config/prisma.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { toPublicUserRef } from "../utils/userRef.js";

export const cleaningRouter = Router();

const TARGET_TYPES = ["MATERIEL", "SURFACE"];
const FREQUENCIES = ["QUOTIDIENNE", "HEBDOMADAIRE", "MENSUELLE", "TRIMESTRIELLE", "ANNUELLE"];
const VERIFICATION_STATUSES = ["CONFORME", "NON_CONFORME", "NON_FAIT"];

const planSchema = z.object({
  designation: z.string().min(1),
  targetType: z.enum(TARGET_TYPES),
  location: z.string().optional(),
  product: z.string().min(1),
  frequency: z.enum(FREQUENCIES),
  instructions: z.string().optional(),
});

const planEditSchema = z.object({
  designation: z.string().min(1).optional(),
  targetType: z.enum(TARGET_TYPES).optional(),
  location: z.string().optional(),
  product: z.string().min(1).optional(),
  frequency: z.enum(FREQUENCIES).optional(),
  instructions: z.string().optional(),
  isActive: z.boolean().optional(),
});

const logSchema = z.object({
  performedAt: z.coerce.date().optional(),
  performedByName: z.string().min(1),
  productUsed: z.string().optional(),
  notes: z.string().optional(),
});

const verifySchema = z.object({
  status: z.enum(VERIFICATION_STATUSES),
  observation: z.string().optional(),
});

function toPublicLog(log) {
  return {
    id: log.id,
    planId: log.planId,
    plan: log.plan
      ? { id: log.plan.id, designation: log.plan.designation, targetType: log.plan.targetType, location: log.plan.location }
      : undefined,
    performedAt: log.performedAt,
    performedByName: log.performedByName,
    productUsed: log.productUsed,
    notes: log.notes,
    recordedBy: toPublicUserRef(log.recordedBy),
    recordedAt: log.recordedAt,
    verification: log.verification
      ? {
          id: log.verification.id,
          status: log.verification.status,
          observation: log.verification.observation,
          verifiedBy: toPublicUserRef(log.verification.verifiedBy),
          verifiedAt: log.verification.verifiedAt,
        }
      : null,
  };
}

function toPublicPlan(plan) {
  return {
    id: plan.id,
    designation: plan.designation,
    targetType: plan.targetType,
    location: plan.location,
    product: plan.product,
    frequency: plan.frequency,
    instructions: plan.instructions,
    isActive: plan.isActive,
    createdBy: toPublicUserRef(plan.createdBy),
    createdAt: plan.createdAt,
    ...(plan.logs && { lastLog: plan.logs[0] ? toPublicLog(plan.logs[0]) : null }),
    ...(plan.allLogs && { logs: plan.allLogs.map(toPublicLog) }),
  };
}

const planInclude = { createdBy: true };
const planListInclude = {
  ...planInclude,
  logs: {
    take: 1,
    orderBy: { performedAt: "desc" },
    include: { recordedBy: true, verification: { include: { verifiedBy: true } } },
  },
};
const logInclude = {
  recordedBy: true,
  verification: { include: { verifiedBy: true } },
};

cleaningRouter.use(authenticate, authorize("USINE", "view"));

cleaningRouter.get("/plans", async (req, res) => {
  const plans = await prisma.cleaningPlan.findMany({
    include: planListInclude,
    orderBy: { designation: "asc" },
  });
  res.json({ plans: plans.map(toPublicPlan) });
});

cleaningRouter.get("/plans/:id", async (req, res) => {
  const id = Number(req.params.id);
  const plan = await prisma.cleaningPlan.findUnique({ where: { id }, include: planInclude });
  if (!plan) {
    return res.status(404).json({ error: "Plan de nettoyage introuvable" });
  }
  const allLogs = await prisma.cleaningLog.findMany({
    where: { planId: id },
    include: logInclude,
    orderBy: { performedAt: "desc" },
  });
  res.json({ plan: toPublicPlan({ ...plan, allLogs }) });
});

cleaningRouter.post("/plans", authorize("USINE", "edit"), async (req, res) => {
  const parsed = planSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Données invalides" });
  }

  const plan = await prisma.cleaningPlan.create({
    data: { ...parsed.data, createdById: req.user.id },
    include: planInclude,
  });

  res.status(201).json({ plan: toPublicPlan(plan) });
});

cleaningRouter.patch("/plans/:id", authorize("USINE", "edit"), async (req, res) => {
  const id = Number(req.params.id);
  const parsed = planEditSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Données invalides" });
  }

  const existing = await prisma.cleaningPlan.findUnique({ where: { id } });
  if (!existing) {
    return res.status(404).json({ error: "Plan de nettoyage introuvable" });
  }

  const plan = await prisma.cleaningPlan.update({
    where: { id },
    data: parsed.data,
    include: planInclude,
  });

  res.json({ plan: toPublicPlan(plan) });
});

cleaningRouter.delete("/plans/:id", authorize("USINE", "edit"), async (req, res) => {
  const id = Number(req.params.id);

  const existing = await prisma.cleaningPlan.findUnique({
    where: { id },
    include: { logs: true },
  });
  if (!existing) {
    return res.status(404).json({ error: "Plan de nettoyage introuvable" });
  }
  if (existing.logs.length > 0) {
    return res.status(400).json({ error: "Ce plan a un historique de nettoyage, suppression impossible" });
  }

  await prisma.cleaningPlan.delete({ where: { id } });
  res.status(204).end();
});

cleaningRouter.post("/plans/:id/logs", authorize("USINE", "edit"), async (req, res) => {
  const id = Number(req.params.id);
  const parsed = logSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Données invalides" });
  }

  const existing = await prisma.cleaningPlan.findUnique({ where: { id } });
  if (!existing) {
    return res.status(404).json({ error: "Plan de nettoyage introuvable" });
  }

  await prisma.cleaningLog.create({
    data: {
      planId: id,
      performedAt: parsed.data.performedAt ?? new Date(),
      performedByName: parsed.data.performedByName,
      productUsed: parsed.data.productUsed,
      notes: parsed.data.notes,
      recordedById: req.user.id,
    },
  });

  const allLogs = await prisma.cleaningLog.findMany({
    where: { planId: id },
    include: logInclude,
    orderBy: { performedAt: "desc" },
  });
  const plan = await prisma.cleaningPlan.findUnique({ where: { id }, include: planInclude });
  res.status(201).json({ plan: toPublicPlan({ ...plan, allLogs }) });
});

cleaningRouter.post("/logs/:logId/verify", authorize("USINE", "edit"), async (req, res) => {
  const logId = Number(req.params.logId);
  const parsed = verifySchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Données invalides" });
  }

  const existing = await prisma.cleaningLog.findUnique({ where: { id: logId }, include: { verification: true } });
  if (!existing) {
    return res.status(404).json({ error: "Fiche de nettoyage introuvable" });
  }
  if (existing.verification) {
    return res.status(400).json({ error: "Cette opération a déjà été vérifiée" });
  }

  await prisma.cleaningVerification.create({
    data: {
      logId,
      status: parsed.data.status,
      observation: parsed.data.observation,
      verifiedById: req.user.id,
    },
  });

  const allLogs = await prisma.cleaningLog.findMany({
    where: { planId: existing.planId },
    include: logInclude,
    orderBy: { performedAt: "desc" },
  });
  const plan = await prisma.cleaningPlan.findUnique({ where: { id: existing.planId }, include: planInclude });
  res.status(201).json({ plan: toPublicPlan({ ...plan, allLogs }) });
});

cleaningRouter.get("/logs", async (req, res) => {
  const logs = await prisma.cleaningLog.findMany({
    include: { ...logInclude, plan: true },
    orderBy: { performedAt: "desc" },
  });
  res.json({ logs: logs.map(toPublicLog) });
});
