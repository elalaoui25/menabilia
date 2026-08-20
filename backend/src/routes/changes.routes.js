import { Router } from "express";
import { z } from "zod";
import { prisma } from "../config/prisma.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { toPublicUserRef } from "../utils/userRef.js";

export const changesRouter = Router();

const changeSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  reason: z.string().optional(),
  impactedAreas: z.string().optional(),
});

const decisionSchema = z.object({
  decisionNotes: z.string().optional(),
});

function toPublicChange(c) {
  return {
    id: c.id,
    title: c.title,
    description: c.description,
    reason: c.reason,
    impactedAreas: c.impactedAreas,
    status: c.status,
    requestedBy: toPublicUserRef(c.requestedBy),
    requestedAt: c.requestedAt,
    approvedBy: toPublicUserRef(c.approvedBy),
    approvedAt: c.approvedAt,
    decisionNotes: c.decisionNotes,
    implementedAt: c.implementedAt,
    closedAt: c.closedAt,
    createdAt: c.createdAt,
  };
}

const changeInclude = { requestedBy: true, approvedBy: true };

changesRouter.use(authenticate, authorize("USINE", "view"));

changesRouter.get("/", async (req, res) => {
  const items = await prisma.changeRequest.findMany({ include: changeInclude, orderBy: { requestedAt: "desc" } });
  res.json({ changes: items.map(toPublicChange) });
});

changesRouter.get("/:id", async (req, res) => {
  const id = Number(req.params.id);
  const change = await prisma.changeRequest.findUnique({ where: { id }, include: changeInclude });
  if (!change) {
    return res.status(404).json({ error: "Demande de modification introuvable" });
  }
  res.json({ change: toPublicChange(change) });
});

changesRouter.post("/", authorize("USINE", "edit"), async (req, res) => {
  const parsed = changeSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Données invalides" });
  }

  const change = await prisma.changeRequest.create({
    data: { ...parsed.data, requestedById: req.user.id },
    include: changeInclude,
  });

  res.status(201).json({ change: toPublicChange(change) });
});

changesRouter.post("/:id/approve", authorize("USINE", "edit"), async (req, res) => {
  const id = Number(req.params.id);
  const parsed = decisionSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Données invalides" });
  }

  const existing = await prisma.changeRequest.findUnique({ where: { id } });
  if (!existing) {
    return res.status(404).json({ error: "Demande de modification introuvable" });
  }
  if (existing.status !== "EN_ATTENTE") {
    return res.status(400).json({ error: "Cette demande a déjà fait l'objet d'une décision" });
  }

  const change = await prisma.changeRequest.update({
    where: { id },
    data: { status: "APPROUVEE", approvedById: req.user.id, approvedAt: new Date(), decisionNotes: parsed.data.decisionNotes },
    include: changeInclude,
  });

  res.json({ change: toPublicChange(change) });
});

changesRouter.post("/:id/reject", authorize("USINE", "edit"), async (req, res) => {
  const id = Number(req.params.id);
  const parsed = decisionSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Données invalides" });
  }

  const existing = await prisma.changeRequest.findUnique({ where: { id } });
  if (!existing) {
    return res.status(404).json({ error: "Demande de modification introuvable" });
  }
  if (existing.status !== "EN_ATTENTE") {
    return res.status(400).json({ error: "Cette demande a déjà fait l'objet d'une décision" });
  }

  const change = await prisma.changeRequest.update({
    where: { id },
    data: {
      status: "REFUSEE",
      approvedById: req.user.id,
      approvedAt: new Date(),
      decisionNotes: parsed.data.decisionNotes,
      closedAt: new Date(),
    },
    include: changeInclude,
  });

  res.json({ change: toPublicChange(change) });
});

changesRouter.post("/:id/implement", authorize("USINE", "edit"), async (req, res) => {
  const id = Number(req.params.id);
  const existing = await prisma.changeRequest.findUnique({ where: { id } });
  if (!existing) {
    return res.status(404).json({ error: "Demande de modification introuvable" });
  }
  if (existing.status !== "APPROUVEE") {
    return res.status(400).json({ error: "Seule une modification approuvée peut être mise en œuvre" });
  }

  const change = await prisma.changeRequest.update({
    where: { id },
    data: { status: "MISE_EN_OEUVRE", implementedAt: new Date() },
    include: changeInclude,
  });

  res.json({ change: toPublicChange(change) });
});

changesRouter.post("/:id/close", authorize("USINE", "edit"), async (req, res) => {
  const id = Number(req.params.id);
  const existing = await prisma.changeRequest.findUnique({ where: { id } });
  if (!existing) {
    return res.status(404).json({ error: "Demande de modification introuvable" });
  }
  if (existing.status !== "MISE_EN_OEUVRE") {
    return res.status(400).json({ error: "Seule une modification mise en œuvre peut être clôturée" });
  }

  const change = await prisma.changeRequest.update({
    where: { id },
    data: { status: "CLOTUREE", closedAt: new Date() },
    include: changeInclude,
  });

  res.json({ change: toPublicChange(change) });
});
