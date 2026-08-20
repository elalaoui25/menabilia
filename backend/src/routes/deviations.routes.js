import { Router } from "express";
import { z } from "zod";
import { prisma } from "../config/prisma.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { toPublicUserRef } from "../utils/userRef.js";

export const deviationsRouter = Router();

const deviationSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  justification: z.string().min(1),
  scope: z.string().optional(),
  startDate: z.coerce.date(),
  endDate: z.coerce.date(),
});

const decisionSchema = z.object({
  decisionNotes: z.string().optional(),
});

const closeSchema = z.object({
  preventiveAction: z.string().min(1),
});

function toPublicDeviation(d) {
  return {
    id: d.id,
    title: d.title,
    description: d.description,
    justification: d.justification,
    scope: d.scope,
    startDate: d.startDate,
    endDate: d.endDate,
    status: d.status,
    requestedBy: toPublicUserRef(d.requestedBy),
    requestedAt: d.requestedAt,
    approvedBy: toPublicUserRef(d.approvedBy),
    approvedAt: d.approvedAt,
    decisionNotes: d.decisionNotes,
    preventiveAction: d.preventiveAction,
    closedAt: d.closedAt,
    createdAt: d.createdAt,
  };
}

const deviationInclude = { requestedBy: true, approvedBy: true };

deviationsRouter.use(authenticate, authorize("USINE", "view"));

deviationsRouter.get("/", async (req, res) => {
  const items = await prisma.deviation.findMany({ include: deviationInclude, orderBy: { requestedAt: "desc" } });
  res.json({ deviations: items.map(toPublicDeviation) });
});

deviationsRouter.get("/:id", async (req, res) => {
  const id = Number(req.params.id);
  const deviation = await prisma.deviation.findUnique({ where: { id }, include: deviationInclude });
  if (!deviation) {
    return res.status(404).json({ error: "Déviation introuvable" });
  }
  res.json({ deviation: toPublicDeviation(deviation) });
});

deviationsRouter.post("/", authorize("USINE", "edit"), async (req, res) => {
  const parsed = deviationSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Données invalides" });
  }
  if (parsed.data.endDate < parsed.data.startDate) {
    return res.status(400).json({ error: "La date de fin doit être postérieure à la date de début" });
  }

  const deviation = await prisma.deviation.create({
    data: { ...parsed.data, requestedById: req.user.id },
    include: deviationInclude,
  });

  res.status(201).json({ deviation: toPublicDeviation(deviation) });
});

deviationsRouter.post("/:id/approve", authorize("USINE", "edit"), async (req, res) => {
  const id = Number(req.params.id);
  const parsed = decisionSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Données invalides" });
  }

  const existing = await prisma.deviation.findUnique({ where: { id } });
  if (!existing) {
    return res.status(404).json({ error: "Déviation introuvable" });
  }
  if (existing.status !== "EN_ATTENTE") {
    return res.status(400).json({ error: "Cette déviation a déjà fait l'objet d'une décision" });
  }

  const deviation = await prisma.deviation.update({
    where: { id },
    data: {
      status: "APPROUVEE",
      approvedById: req.user.id,
      approvedAt: new Date(),
      decisionNotes: parsed.data.decisionNotes,
    },
    include: deviationInclude,
  });

  res.json({ deviation: toPublicDeviation(deviation) });
});

deviationsRouter.post("/:id/reject", authorize("USINE", "edit"), async (req, res) => {
  const id = Number(req.params.id);
  const parsed = decisionSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Données invalides" });
  }

  const existing = await prisma.deviation.findUnique({ where: { id } });
  if (!existing) {
    return res.status(404).json({ error: "Déviation introuvable" });
  }
  if (existing.status !== "EN_ATTENTE") {
    return res.status(400).json({ error: "Cette déviation a déjà fait l'objet d'une décision" });
  }

  const deviation = await prisma.deviation.update({
    where: { id },
    data: {
      status: "REFUSEE",
      approvedById: req.user.id,
      approvedAt: new Date(),
      decisionNotes: parsed.data.decisionNotes,
      closedAt: new Date(),
    },
    include: deviationInclude,
  });

  res.json({ deviation: toPublicDeviation(deviation) });
});

deviationsRouter.post("/:id/close", authorize("USINE", "edit"), async (req, res) => {
  const id = Number(req.params.id);
  const parsed = closeSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Données invalides" });
  }

  const existing = await prisma.deviation.findUnique({ where: { id } });
  if (!existing) {
    return res.status(404).json({ error: "Déviation introuvable" });
  }
  if (existing.status !== "APPROUVEE") {
    return res.status(400).json({ error: "Seule une déviation approuvée peut être clôturée" });
  }

  const deviation = await prisma.deviation.update({
    where: { id },
    data: { status: "CLOTUREE", preventiveAction: parsed.data.preventiveAction, closedAt: new Date() },
    include: deviationInclude,
  });

  res.json({ deviation: toPublicDeviation(deviation) });
});
