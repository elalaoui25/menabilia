import { Router } from "express";
import { z } from "zod";
import { prisma } from "../config/prisma.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { toPublicUserRef } from "../utils/userRef.js";

export const reclamationsRouter = Router();

function toPublicBatchRef(b) {
  return b ? { id: b.id, lotNumber: b.lotNumber, productName: b.productName } : null;
}

// ---------- Réclamations ----------

const complaintSchema = z.object({
  productionBatchId: z.coerce.number().int().optional(),
  productName: z.string().optional(),
  clientName: z.string().min(1),
  contactInfo: z.string().optional(),
  description: z.string().min(1),
});

const investigateSchema = z.object({
  investigation: z.string().min(1),
  otherLotsChecked: z.boolean().default(false),
});

const closeComplaintSchema = z.object({
  preventiveAction: z.string().min(1),
});

function toPublicComplaint(c) {
  return {
    id: c.id,
    productionBatch: toPublicBatchRef(c.productionBatch),
    productName: c.productName,
    clientName: c.clientName,
    contactInfo: c.contactInfo,
    description: c.description,
    receivedAt: c.receivedAt,
    status: c.status,
    investigation: c.investigation,
    preventiveAction: c.preventiveAction,
    otherLotsChecked: c.otherLotsChecked,
    closedAt: c.closedAt,
    createdBy: toPublicUserRef(c.createdBy),
    createdAt: c.createdAt,
  };
}

const complaintInclude = { productionBatch: true, createdBy: true };

reclamationsRouter.use(authenticate, authorize("USINE", "view"));

reclamationsRouter.get("/complaints", async (req, res) => {
  const items = await prisma.complaint.findMany({ include: complaintInclude, orderBy: { receivedAt: "desc" } });
  res.json({ complaints: items.map(toPublicComplaint) });
});

reclamationsRouter.post("/complaints", authorize("USINE", "edit"), async (req, res) => {
  const parsed = complaintSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Données invalides" });
  }

  const complaint = await prisma.complaint.create({
    data: { ...parsed.data, createdById: req.user.id },
    include: complaintInclude,
  });

  res.status(201).json({ complaint: toPublicComplaint(complaint) });
});

reclamationsRouter.post("/complaints/:id/investigate", authorize("USINE", "edit"), async (req, res) => {
  const id = Number(req.params.id);
  const parsed = investigateSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Données invalides" });
  }

  const existing = await prisma.complaint.findUnique({ where: { id } });
  if (!existing) {
    return res.status(404).json({ error: "Réclamation introuvable" });
  }

  const complaint = await prisma.complaint.update({
    where: { id },
    data: { ...parsed.data, status: "EN_COURS" },
    include: complaintInclude,
  });

  res.json({ complaint: toPublicComplaint(complaint) });
});

reclamationsRouter.post("/complaints/:id/close", authorize("USINE", "edit"), async (req, res) => {
  const id = Number(req.params.id);
  const parsed = closeComplaintSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Données invalides" });
  }

  const existing = await prisma.complaint.findUnique({ where: { id } });
  if (!existing) {
    return res.status(404).json({ error: "Réclamation introuvable" });
  }

  const complaint = await prisma.complaint.update({
    where: { id },
    data: { status: "CLOTUREE", preventiveAction: parsed.data.preventiveAction, closedAt: new Date() },
    include: complaintInclude,
  });

  res.json({ complaint: toPublicComplaint(complaint) });
});

// ---------- Rappels ----------

const recallSchema = z.object({
  productionBatchId: z.coerce.number().int(),
  reason: z.string().min(1),
});

const recallCloseSchema = z.object({
  notes: z.string().optional(),
});

function toPublicRecall(r) {
  return {
    id: r.id,
    productionBatch: toPublicBatchRef(r.productionBatch),
    reason: r.reason,
    authoritiesNotified: r.authoritiesNotified,
    status: r.status,
    initiatedAt: r.initiatedAt,
    initiatedBy: toPublicUserRef(r.initiatedBy),
    closedAt: r.closedAt,
    notes: r.notes,
  };
}

const recallInclude = { productionBatch: true, initiatedBy: true };

reclamationsRouter.get("/recalls", async (req, res) => {
  const items = await prisma.recall.findMany({ include: recallInclude, orderBy: { initiatedAt: "desc" } });
  res.json({ recalls: items.map(toPublicRecall) });
});

reclamationsRouter.post("/recalls", authorize("USINE", "edit"), async (req, res) => {
  const parsed = recallSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Données invalides" });
  }

  const batch = await prisma.productionBatch.findUnique({ where: { id: parsed.data.productionBatchId } });
  if (!batch) {
    return res.status(404).json({ error: "Lot de production introuvable" });
  }

  const recall = await prisma.recall.create({
    data: { ...parsed.data, initiatedById: req.user.id },
    include: recallInclude,
  });

  res.status(201).json({ recall: toPublicRecall(recall) });
});

reclamationsRouter.post("/recalls/:id/notify-authorities", authorize("USINE", "edit"), async (req, res) => {
  const id = Number(req.params.id);
  const existing = await prisma.recall.findUnique({ where: { id } });
  if (!existing) {
    return res.status(404).json({ error: "Rappel introuvable" });
  }

  const recall = await prisma.recall.update({
    where: { id },
    data: { authoritiesNotified: true, status: existing.status === "DECLENCHE" ? "EN_COURS" : existing.status },
    include: recallInclude,
  });

  res.json({ recall: toPublicRecall(recall) });
});

reclamationsRouter.post("/recalls/:id/close", authorize("USINE", "edit"), async (req, res) => {
  const id = Number(req.params.id);
  const parsed = recallCloseSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Données invalides" });
  }

  const existing = await prisma.recall.findUnique({ where: { id } });
  if (!existing) {
    return res.status(404).json({ error: "Rappel introuvable" });
  }

  const recall = await prisma.recall.update({
    where: { id },
    data: { status: "CLOTURE", notes: parsed.data.notes, closedAt: new Date() },
    include: recallInclude,
  });

  res.json({ recall: toPublicRecall(recall) });
});
