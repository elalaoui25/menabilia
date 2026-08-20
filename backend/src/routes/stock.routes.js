import { Router } from "express";
import { z } from "zod";
import { prisma } from "../config/prisma.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { toPublicUserRef } from "../utils/userRef.js";

export const stockRouter = Router();

const entrySchema = z.object({
  receiptId: z.coerce.number().int(),
  quantity: z.coerce.number().positive().optional(),
});

const withdrawalSchema = z.object({
  quantity: z.coerce.number().positive(),
  reason: z.string().optional(),
});

function toPublicReceiptSummary(receipt) {
  return {
    id: receipt.id,
    category: receipt.category,
    productName: receipt.productName,
    supplier: receipt.supplier,
    lotNumber: receipt.lotNumber,
    quantity: receipt.quantity,
    unit: receipt.unit,
    receivedAt: receipt.receivedAt,
  };
}

function toPublicWithdrawal(w) {
  return {
    id: w.id,
    quantity: w.quantity,
    reason: w.reason,
    withdrawnAt: w.withdrawnAt,
    withdrawnBy: toPublicUserRef(w.withdrawnBy),
  };
}

function toPublicStockEntry(entry) {
  const totalWithdrawn = entry.withdrawals.reduce((sum, w) => sum + w.quantity, 0);
  return {
    id: entry.id,
    receiptId: entry.receiptId,
    category: entry.receipt.category,
    productName: entry.receipt.productName,
    supplier: entry.receipt.supplier,
    lotNumber: entry.receipt.lotNumber,
    unit: entry.receipt.unit,
    quantity: entry.quantity,
    enteredAt: entry.enteredAt,
    enteredBy: toPublicUserRef(entry.enteredBy),
    withdrawals: entry.withdrawals.map(toPublicWithdrawal),
    totalWithdrawn,
    remaining: entry.quantity - totalWithdrawn,
  };
}

const entryInclude = {
  receipt: true,
  enteredBy: true,
  withdrawals: { include: { withdrawnBy: true }, orderBy: { withdrawnAt: "desc" } },
};

stockRouter.use(authenticate, authorize("USINE", "view"));

stockRouter.get("/available-receipts", async (req, res) => {
  const receipts = await prisma.materialReceipt.findMany({
    where: { status: "VALIDE", stockEntry: null },
    orderBy: { receivedAt: "desc" },
  });
  res.json({ receipts: receipts.map(toPublicReceiptSummary) });
});

stockRouter.get("/entries", async (req, res) => {
  const entries = await prisma.stockEntry.findMany({
    include: entryInclude,
    orderBy: { enteredAt: "desc" },
  });
  res.json({ entries: entries.map(toPublicStockEntry) });
});

stockRouter.post("/entries", authorize("USINE", "edit"), async (req, res) => {
  const parsed = entrySchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Données invalides" });
  }

  const receipt = await prisma.materialReceipt.findUnique({ where: { id: parsed.data.receiptId } });
  if (!receipt) {
    return res.status(404).json({ error: "Réception introuvable" });
  }
  if (receipt.status !== "VALIDE") {
    return res.status(400).json({ error: "Seules les réceptions libérées peuvent entrer en stock" });
  }

  const existing = await prisma.stockEntry.findUnique({ where: { receiptId: receipt.id } });
  if (existing) {
    return res.status(409).json({ error: "Cette réception est déjà entrée en stock" });
  }

  const quantity = parsed.data.quantity ?? receipt.quantity;
  if (quantity > receipt.quantity) {
    return res.status(400).json({ error: "La quantité ne peut pas dépasser la quantité réceptionnée" });
  }

  const entry = await prisma.stockEntry.create({
    data: { receiptId: receipt.id, quantity, enteredById: req.user.id },
    include: entryInclude,
  });

  res.status(201).json({ entry: toPublicStockEntry(entry) });
});

stockRouter.post("/entries/:id/withdrawals", authorize("USINE", "edit"), async (req, res) => {
  const id = Number(req.params.id);
  const parsed = withdrawalSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Données invalides" });
  }

  const entry = await prisma.stockEntry.findUnique({
    where: { id },
    include: { withdrawals: true },
  });
  if (!entry) {
    return res.status(404).json({ error: "Entrée de stock introuvable" });
  }

  const alreadyWithdrawn = entry.withdrawals.reduce((sum, w) => sum + w.quantity, 0);
  const remaining = entry.quantity - alreadyWithdrawn;
  if (parsed.data.quantity > remaining) {
    return res.status(400).json({ error: `Quantité disponible insuffisante (stock réel : ${remaining})` });
  }

  await prisma.stockWithdrawal.create({
    data: {
      stockEntryId: id,
      quantity: parsed.data.quantity,
      reason: parsed.data.reason,
      withdrawnById: req.user.id,
    },
  });

  const updated = await prisma.stockEntry.findUnique({ where: { id }, include: entryInclude });
  res.status(201).json({ entry: toPublicStockEntry(updated) });
});
