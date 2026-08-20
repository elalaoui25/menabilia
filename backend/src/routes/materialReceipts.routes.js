import { Router } from "express";
import { z } from "zod";
import { prisma } from "../config/prisma.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { toPublicUserRef } from "../utils/userRef.js";
import { upload } from "../middleware/upload.js";

export const materialReceiptsRouter = Router();

const CATEGORIES = ["CHIMIQUE", "EMBALLAGE", "CONSOMMABLE"];
const STATUSES = ["EN_ATTENTE", "VALIDE", "QUARANTAINE", "REFUSE"];

const receiptSchema = z.object({
  category: z.enum(CATEGORIES),
  productName: z.string().min(1),
  supplier: z.string().min(1),
  quantity: z.coerce.number().positive(),
  unit: z.string().min(1),
  lotNumber: z.string().optional(),
  deliveryNote: z.string().optional(),
  receivedAt: z.coerce.date(),
  receivedByName: z.string().min(1),
  expiryDate: z.coerce.date().optional(),
  isConform: z.boolean().default(true),
  notes: z.string().optional(),
  status: z.enum(STATUSES).default("EN_ATTENTE"),
});

const statusSchema = z.object({
  status: z.enum(STATUSES),
  observation: z.string().optional(),
});

const editSchema = z.object({
  category: z.enum(CATEGORIES).optional(),
  productName: z.string().min(1).optional(),
  supplier: z.string().min(1).optional(),
  quantity: z.coerce.number().positive().optional(),
  unit: z.string().min(1).optional(),
  lotNumber: z.string().optional(),
  deliveryNote: z.string().optional(),
  receivedAt: z.coerce.date().optional(),
  receivedByName: z.string().min(1).optional(),
  expiryDate: z.coerce.date().optional(),
  isConform: z.boolean().optional(),
  notes: z.string().optional(),
});

function toPublicReceipt(receipt) {
  return {
    id: receipt.id,
    category: receipt.category,
    productName: receipt.productName,
    supplier: receipt.supplier,
    quantity: receipt.quantity,
    unit: receipt.unit,
    lotNumber: receipt.lotNumber,
    deliveryNote: receipt.deliveryNote,
    receivedAt: receipt.receivedAt,
    receivedByName: receipt.receivedByName,
    expiryDate: receipt.expiryDate,
    isConform: receipt.isConform,
    notes: receipt.notes,
    certificateFile: receipt.certificateFile,
    certificateOriginalName: receipt.certificateOriginalName,
    technicalFile: receipt.technicalFile,
    technicalFileOriginalName: receipt.technicalFileOriginalName,
    status: receipt.status,
    statusUpdatedAt: receipt.statusUpdatedAt,
    statusUpdatedBy: toPublicUserRef(receipt.statusUpdatedBy),
    receivedBy: toPublicUserRef(receipt.receivedBy),
    createdAt: receipt.createdAt,
    ...(receipt.statusHistory && {
      statusHistory: receipt.statusHistory.map((h) => ({
        id: h.id,
        fromStatus: h.fromStatus,
        toStatus: h.toStatus,
        observation: h.observation,
        changedBy: toPublicUserRef(h.changedBy),
        changedAt: h.changedAt,
      })),
    }),
  };
}

const receiptInclude = { receivedBy: true, statusUpdatedBy: true };
const receiptDetailInclude = {
  ...receiptInclude,
  statusHistory: { include: { changedBy: true }, orderBy: { changedAt: "desc" } },
};

materialReceiptsRouter.use(authenticate, authorize("USINE", "view"));

materialReceiptsRouter.get("/", async (req, res) => {
  const receipts = await prisma.materialReceipt.findMany({
    include: receiptInclude,
    orderBy: { receivedAt: "desc" },
  });
  res.json({ receipts: receipts.map(toPublicReceipt) });
});

materialReceiptsRouter.get("/history", async (req, res) => {
  const entries = await prisma.receiptStatusHistory.findMany({
    include: {
      changedBy: true,
      receipt: { select: { id: true, productName: true, supplier: true, category: true, lotNumber: true } },
    },
    orderBy: { changedAt: "desc" },
  });

  res.json({
    history: entries.map((h) => ({
      id: h.id,
      receiptId: h.receiptId,
      productName: h.receipt.productName,
      supplier: h.receipt.supplier,
      category: h.receipt.category,
      lotNumber: h.receipt.lotNumber,
      fromStatus: h.fromStatus,
      toStatus: h.toStatus,
      observation: h.observation,
      changedBy: toPublicUserRef(h.changedBy),
      changedAt: h.changedAt,
    })),
  });
});

materialReceiptsRouter.get("/:id", async (req, res) => {
  const id = Number(req.params.id);
  const receipt = await prisma.materialReceipt.findUnique({
    where: { id },
    include: receiptDetailInclude,
  });

  if (!receipt) {
    return res.status(404).json({ error: "Réception introuvable" });
  }

  res.json({ receipt: toPublicReceipt(receipt) });
});

materialReceiptsRouter.post("/", authorize("USINE", "edit"), async (req, res) => {
  const parsed = receiptSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Données invalides" });
  }

  const receipt = await prisma.materialReceipt.create({
    data: {
      ...parsed.data,
      receivedById: req.user.id,
      statusUpdatedAt: new Date(),
      statusUpdatedById: req.user.id,
      statusHistory: {
        create: {
          fromStatus: null,
          toStatus: parsed.data.status,
          observation: "Création de la fiche de réception",
          changedById: req.user.id,
        },
      },
    },
    include: receiptInclude,
  });

  res.status(201).json({ receipt: toPublicReceipt(receipt) });
});

materialReceiptsRouter.patch("/:id", authorize("USINE", "edit"), async (req, res) => {
  const id = Number(req.params.id);
  const parsed = editSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Données invalides" });
  }

  const existing = await prisma.materialReceipt.findUnique({ where: { id } });
  if (!existing) {
    return res.status(404).json({ error: "Réception introuvable" });
  }

  const receipt = await prisma.materialReceipt.update({
    where: { id },
    data: parsed.data,
    include: receiptInclude,
  });

  res.json({ receipt: toPublicReceipt(receipt) });
});

materialReceiptsRouter.post(
  "/:id/certificate",
  authorize("USINE", "edit"),
  upload.single("file"),
  async (req, res) => {
    const id = Number(req.params.id);
    if (!req.file) {
      return res.status(400).json({ error: "Aucun fichier reçu" });
    }

    const existing = await prisma.materialReceipt.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ error: "Réception introuvable" });
    }

    const receipt = await prisma.materialReceipt.update({
      where: { id },
      data: { certificateFile: req.file.filename, certificateOriginalName: req.file.originalname },
      include: receiptInclude,
    });

    res.status(201).json({ receipt: toPublicReceipt(receipt) });
  }
);

materialReceiptsRouter.post(
  "/:id/technical-file",
  authorize("USINE", "edit"),
  upload.single("file"),
  async (req, res) => {
    const id = Number(req.params.id);
    if (!req.file) {
      return res.status(400).json({ error: "Aucun fichier reçu" });
    }

    const existing = await prisma.materialReceipt.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ error: "Réception introuvable" });
    }

    const receipt = await prisma.materialReceipt.update({
      where: { id },
      data: { technicalFile: req.file.filename, technicalFileOriginalName: req.file.originalname },
      include: receiptInclude,
    });

    res.status(201).json({ receipt: toPublicReceipt(receipt) });
  }
);

materialReceiptsRouter.delete("/:id", authorize("USINE", "edit"), async (req, res) => {
  const id = Number(req.params.id);

  const existing = await prisma.materialReceipt.findUnique({
    where: { id },
    include: { stockEntry: true },
  });
  if (!existing) {
    return res.status(404).json({ error: "Réception introuvable" });
  }
  if (existing.stockEntry) {
    return res.status(400).json({ error: "Cette réception est déjà entrée en stock, suppression impossible" });
  }

  await prisma.receiptStatusHistory.deleteMany({ where: { receiptId: id } });
  await prisma.materialReceipt.delete({ where: { id } });

  res.status(204).end();
});

materialReceiptsRouter.patch("/:id/status", authorize("USINE", "edit"), async (req, res) => {
  const id = Number(req.params.id);
  const parsed = statusSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Statut invalide" });
  }

  const existing = await prisma.materialReceipt.findUnique({ where: { id } });
  if (!existing) {
    return res.status(404).json({ error: "Réception introuvable" });
  }

  const receipt = await prisma.materialReceipt.update({
    where: { id },
    data: {
      status: parsed.data.status,
      statusUpdatedAt: new Date(),
      statusUpdatedById: req.user.id,
      statusHistory: {
        create: {
          fromStatus: existing.status,
          toStatus: parsed.data.status,
          observation: parsed.data.observation,
          changedById: req.user.id,
        },
      },
    },
    include: receiptDetailInclude,
  });

  res.json({ receipt: toPublicReceipt(receipt) });
});
