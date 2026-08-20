import { Router } from "express";
import { z } from "zod";
import { prisma } from "../config/prisma.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { toPublicUserRef } from "../utils/userRef.js";

export const nonConformitiesRouter = Router();

const SOURCES = ["RECEPTION", "PRODUCTION", "NETTOYAGE", "LABORATOIRE", "MATERIEL", "ETALONNAGE", "AUTRE"];
const SEVERITIES = ["MINEURE", "MAJEURE", "CRITIQUE"];

const ncSchema = z.object({
  source: z.enum(SOURCES),
  referenceLabel: z.string().optional(),
  title: z.string().min(1),
  description: z.string().min(1),
  severity: z.enum(SEVERITIES).default("MINEURE"),
});

const ncEditSchema = z.object({
  title: z.string().min(1).optional(),
  description: z.string().min(1).optional(),
  severity: z.enum(SEVERITIES).optional(),
  referenceLabel: z.string().optional(),
});

const actionSchema = z.object({
  description: z.string().min(1),
  responsible: z.string().optional(),
  dueDate: z.coerce.date().optional(),
});

const completeActionSchema = z.object({
  completedDate: z.coerce.date(),
  isEffective: z.boolean().default(true),
  effectivenessNotes: z.string().optional(),
});

function toPublicAction(a) {
  return {
    id: a.id,
    description: a.description,
    responsible: a.responsible,
    dueDate: a.dueDate,
    completedDate: a.completedDate,
    isEffective: a.isEffective,
    effectivenessNotes: a.effectivenessNotes,
    status: a.status,
    createdBy: toPublicUserRef(a.createdBy),
    createdAt: a.createdAt,
  };
}

function toPublicNC(nc) {
  return {
    id: nc.id,
    source: nc.source,
    referenceLabel: nc.referenceLabel,
    title: nc.title,
    description: nc.description,
    severity: nc.severity,
    status: nc.status,
    detectedAt: nc.detectedAt,
    detectedBy: toPublicUserRef(nc.detectedBy),
    createdAt: nc.createdAt,
    ...(nc.actions && { actions: nc.actions.map(toPublicAction) }),
  };
}

const ncInclude = { detectedBy: true };
const ncDetailInclude = {
  ...ncInclude,
  actions: { include: { createdBy: true }, orderBy: { createdAt: "desc" } },
};

nonConformitiesRouter.use(authenticate, authorize("USINE", "view"));

nonConformitiesRouter.get("/", async (req, res) => {
  const items = await prisma.nonConformity.findMany({
    include: ncDetailInclude,
    orderBy: { detectedAt: "desc" },
  });
  res.json({ nonConformities: items.map(toPublicNC) });
});

nonConformitiesRouter.get("/:id", async (req, res) => {
  const id = Number(req.params.id);
  const nc = await prisma.nonConformity.findUnique({ where: { id }, include: ncDetailInclude });
  if (!nc) {
    return res.status(404).json({ error: "Non-conformité introuvable" });
  }
  res.json({ nonConformity: toPublicNC(nc) });
});

nonConformitiesRouter.post("/", authorize("USINE", "edit"), async (req, res) => {
  const parsed = ncSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Données invalides" });
  }

  const nc = await prisma.nonConformity.create({
    data: { ...parsed.data, detectedById: req.user.id },
    include: ncDetailInclude,
  });

  res.status(201).json({ nonConformity: toPublicNC(nc) });
});

nonConformitiesRouter.patch("/:id", authorize("USINE", "edit"), async (req, res) => {
  const id = Number(req.params.id);
  const parsed = ncEditSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Données invalides" });
  }

  const existing = await prisma.nonConformity.findUnique({ where: { id } });
  if (!existing) {
    return res.status(404).json({ error: "Non-conformité introuvable" });
  }

  const nc = await prisma.nonConformity.update({
    where: { id },
    data: parsed.data,
    include: ncDetailInclude,
  });

  res.json({ nonConformity: toPublicNC(nc) });
});

nonConformitiesRouter.post("/:id/actions", authorize("USINE", "edit"), async (req, res) => {
  const id = Number(req.params.id);
  const parsed = actionSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Données invalides" });
  }

  const existing = await prisma.nonConformity.findUnique({ where: { id } });
  if (!existing) {
    return res.status(404).json({ error: "Non-conformité introuvable" });
  }

  await prisma.$transaction(async (tx) => {
    await tx.correctiveAction.create({
      data: {
        nonConformityId: id,
        description: parsed.data.description,
        responsible: parsed.data.responsible,
        dueDate: parsed.data.dueDate,
        createdById: req.user.id,
      },
    });
    if (existing.status === "OUVERTE") {
      await tx.nonConformity.update({ where: { id }, data: { status: "ACTION_EN_COURS" } });
    }
  });

  const nc = await prisma.nonConformity.findUnique({ where: { id }, include: ncDetailInclude });
  res.status(201).json({ nonConformity: toPublicNC(nc) });
});

nonConformitiesRouter.patch("/actions/:actionId/complete", authorize("USINE", "edit"), async (req, res) => {
  const actionId = Number(req.params.actionId);
  const parsed = completeActionSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Données invalides" });
  }

  const existing = await prisma.correctiveAction.findUnique({ where: { id: actionId } });
  if (!existing) {
    return res.status(404).json({ error: "Action introuvable" });
  }

  await prisma.correctiveAction.update({
    where: { id: actionId },
    data: {
      status: "TERMINEE",
      completedDate: parsed.data.completedDate,
      isEffective: parsed.data.isEffective,
      effectivenessNotes: parsed.data.effectivenessNotes,
    },
  });

  const nc = await prisma.nonConformity.findUnique({ where: { id: existing.nonConformityId }, include: ncDetailInclude });
  res.json({ nonConformity: toPublicNC(nc) });
});

nonConformitiesRouter.post("/:id/close", authorize("USINE", "edit"), async (req, res) => {
  const id = Number(req.params.id);
  const existing = await prisma.nonConformity.findUnique({ where: { id }, include: { actions: true } });
  if (!existing) {
    return res.status(404).json({ error: "Non-conformité introuvable" });
  }
  const openActions = existing.actions.filter((a) => a.status !== "TERMINEE");
  if (openActions.length > 0) {
    return res.status(400).json({ error: "Toutes les actions doivent être clôturées avant de clôturer la non-conformité" });
  }

  const nc = await prisma.nonConformity.update({
    where: { id },
    data: { status: "CLOTUREE" },
    include: ncDetailInclude,
  });
  res.json({ nonConformity: toPublicNC(nc) });
});
