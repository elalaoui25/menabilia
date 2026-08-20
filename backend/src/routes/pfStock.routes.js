import { Router } from "express";
import { z } from "zod";
import { prisma } from "../config/prisma.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { toPublicUserRef } from "../utils/userRef.js";

export const pfStockRouter = Router();

const entrySchema = z.object({
  productionBatchId: z.coerce.number().int(),
  quantity: z.coerce.number().positive().optional(),
});

const withdrawalSchema = z.object({
  quantity: z.coerce.number().positive(),
  destination: z.string().min(1),
  driverName: z.string().optional(),
  vehiclePlate: z.string().optional(),
  labelingConform: z.boolean().default(true),
  packagingConform: z.boolean().default(true),
  reason: z.string().optional(),
});

function toPublicBatchSummary(batch) {
  return {
    id: batch.id,
    sheetNumber: String(batch.id),
    productName: batch.productName,
    lotNumber: batch.lotNumber,
    startDate: batch.startDate,
    expiryDate: batch.expiryDate,
    packaging: batch.packaging,
    unitsCount: batch.unitsCount,
  };
}

function toPublicWithdrawal(w) {
  return {
    id: w.id,
    quantity: w.quantity,
    destination: w.destination,
    driverName: w.driverName,
    vehiclePlate: w.vehiclePlate,
    labelingConform: w.labelingConform,
    packagingConform: w.packagingConform,
    reason: w.reason,
    withdrawnAt: w.withdrawnAt,
    withdrawnBy: toPublicUserRef(w.withdrawnBy),
  };
}

function toPublicEntry(entry) {
  const totalWithdrawn = entry.withdrawals.reduce((sum, w) => sum + w.quantity, 0);
  return {
    id: entry.id,
    productionBatchId: entry.productionBatchId,
    productName: entry.productionBatch.productName,
    lotNumber: entry.productionBatch.lotNumber,
    startDate: entry.productionBatch.startDate,
    expiryDate: entry.productionBatch.expiryDate,
    packaging: entry.productionBatch.packaging,
    quantity: entry.quantity,
    enteredAt: entry.enteredAt,
    enteredBy: toPublicUserRef(entry.enteredBy),
    withdrawals: entry.withdrawals.map(toPublicWithdrawal),
    totalWithdrawn,
    remaining: entry.quantity - totalWithdrawn,
  };
}

const entryInclude = {
  productionBatch: true,
  enteredBy: true,
  withdrawals: { include: { withdrawnBy: true }, orderBy: { withdrawnAt: "desc" } },
};

pfStockRouter.use(authenticate, authorize("USINE", "view"));

pfStockRouter.get("/available-batches", async (req, res) => {
  const batches = await prisma.productionBatch.findMany({
    where: { status: "LIBERE", pfStockEntry: null },
    orderBy: { startDate: "desc" },
  });
  res.json({ batches: batches.map(toPublicBatchSummary) });
});

pfStockRouter.get("/entries", async (req, res) => {
  const entries = await prisma.pFStockEntry.findMany({
    include: entryInclude,
    orderBy: { enteredAt: "desc" },
  });
  res.json({ entries: entries.map(toPublicEntry) });
});

pfStockRouter.post("/entries", authorize("USINE", "edit"), async (req, res) => {
  const parsed = entrySchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Données invalides" });
  }

  const batch = await prisma.productionBatch.findUnique({ where: { id: parsed.data.productionBatchId } });
  if (!batch) {
    return res.status(404).json({ error: "Production introuvable" });
  }
  if (batch.status !== "LIBERE") {
    return res.status(400).json({ error: "Seuls les produits libérés peuvent entrer en stock" });
  }

  const existing = await prisma.pFStockEntry.findUnique({ where: { productionBatchId: batch.id } });
  if (existing) {
    return res.status(409).json({ error: "Ce produit est déjà entré en stock" });
  }

  const quantity = parsed.data.quantity ?? batch.unitsCount;
  if (!quantity) {
    return res.status(400).json({ error: "Quantité introuvable : indique une quantité" });
  }

  const entry = await prisma.pFStockEntry.create({
    data: { productionBatchId: batch.id, quantity, enteredById: req.user.id },
    include: entryInclude,
  });

  res.status(201).json({ entry: toPublicEntry(entry) });
});

pfStockRouter.post("/entries/:id/withdrawals", authorize("USINE", "edit"), async (req, res) => {
  const id = Number(req.params.id);
  const parsed = withdrawalSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Données invalides" });
  }

  const entry = await prisma.pFStockEntry.findUnique({ where: { id }, include: { withdrawals: true } });
  if (!entry) {
    return res.status(404).json({ error: "Entrée de stock introuvable" });
  }

  const alreadyWithdrawn = entry.withdrawals.reduce((sum, w) => sum + w.quantity, 0);
  const remaining = entry.quantity - alreadyWithdrawn;
  if (parsed.data.quantity > remaining) {
    return res.status(400).json({ error: `Quantité disponible insuffisante (stock réel : ${remaining})` });
  }

  await prisma.pFStockWithdrawal.create({
    data: {
      pfStockEntryId: id,
      quantity: parsed.data.quantity,
      destination: parsed.data.destination,
      driverName: parsed.data.driverName,
      vehiclePlate: parsed.data.vehiclePlate,
      labelingConform: parsed.data.labelingConform,
      packagingConform: parsed.data.packagingConform,
      reason: parsed.data.reason,
      withdrawnById: req.user.id,
    },
  });

  const updated = await prisma.pFStockEntry.findUnique({ where: { id }, include: entryInclude });
  res.status(201).json({ entry: toPublicEntry(updated) });
});
