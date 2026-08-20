import { Router } from "express";
import { z } from "zod";
import { prisma } from "../config/prisma.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { toPublicUserRef } from "../utils/userRef.js";

export const productionRouter = Router();

const materialLineSchema = z.object({
  stockEntryId: z.coerce.number().int(),
  quantity: z.coerce.number().positive(),
});

const STAGES = ["PESEE", "MELANGE", "CONDITIONNEMENT", "CONTROLE_FINAL"];

const batchSchema = z.object({
  lotNumber: z.string().min(1),
  startDate: z.coerce.date(),
  productName: z.string().min(1),
  expiryDate: z.coerce.date().optional(),
  plannedQuantity: z.coerce.number().positive().optional(),
  unitsCount: z.coerce.number().int().positive().optional(),
  materials: z.array(materialLineSchema).default([]),
});

const checkItemSchema = z.object({
  section: z.string().min(1),
  label: z.string().min(1),
  criterion: z.string().optional(),
  result: z.string().optional(),
  isConform: z.boolean().optional(),
});

const peseeStageSchema = z.object({
  equipment: z.string().optional(),
  checks: z.array(checkItemSchema).default([]),
});

const melangeStageSchema = z.object({
  equipment: z.string().optional(),
  notes: z.string().optional(),
  checks: z.array(checkItemSchema).default([]),
});

const conditionnementStageSchema = z.object({
  equipment: z.string().optional(),
  notes: z.string().optional(),
  packaging: z.string().optional(),
  checks: z.array(checkItemSchema).default([]),
  fillingFilledCount: z.coerce.number().int().optional(),
  fillingFilledRemaining: z.coerce.number().int().optional(),
  fillingLabeledCount: z.coerce.number().int().optional(),
  fillingLabeledRemaining: z.coerce.number().int().optional(),
});

const controleFinalStageSchema = z.object({
  sampleSize: z.string().optional(),
  controlDate: z.coerce.date().optional(),
  checks: z.array(checkItemSchema).default([]),
  decision: z.enum(["CONFORME", "NON_CONFORME"]),
  fncNumber: z.string().optional(),
});

function toPublicUserRefSafe(user) {
  return toPublicUserRef(user);
}

function toPublicBatch(batch) {
  return {
    id: batch.id,
    sheetNumber: String(batch.id),
    lotNumber: batch.lotNumber,
    startDate: batch.startDate,
    productName: batch.productName,
    expiryDate: batch.expiryDate,
    plannedQuantity: batch.plannedQuantity,
    unitsCount: batch.unitsCount,
    status: batch.status,
    stage: batch.stage,
    peseeEquipment: batch.peseeEquipment,
    melangeEquipment: batch.melangeEquipment,
    melangeNotes: batch.melangeNotes,
    conditionnementEquipment: batch.conditionnementEquipment,
    conditionnementNotes: batch.conditionnementNotes,
    packaging: batch.packaging,
    fillingFilledCount: batch.fillingFilledCount,
    fillingFilledRemaining: batch.fillingFilledRemaining,
    fillingLabeledCount: batch.fillingLabeledCount,
    fillingLabeledRemaining: batch.fillingLabeledRemaining,
    controlSampleSize: batch.controlSampleSize,
    controlDate: batch.controlDate,
    fncNumber: batch.fncNumber,
    createdBy: toPublicUserRefSafe(batch.createdBy),
    createdAt: batch.createdAt,
    materials: (batch.materials ?? []).map((m) => ({
      id: m.id,
      quantity: m.stockWithdrawal.quantity,
      productName: m.stockWithdrawal.stockEntry.receipt.productName,
      lotNumber: m.stockWithdrawal.stockEntry.receipt.lotNumber,
      supplier: m.stockWithdrawal.stockEntry.receipt.supplier,
      unit: m.stockWithdrawal.stockEntry.receipt.unit,
      expiryDate: m.stockWithdrawal.stockEntry.receipt.expiryDate,
    })),
    checkItems: (batch.checkItems ?? []).map((c) => ({
      id: c.id,
      stage: c.stage,
      section: c.section,
      label: c.label,
      criterion: c.criterion,
      result: c.result,
      isConform: c.isConform,
      recordedBy: toPublicUserRefSafe(c.recordedBy),
      recordedAt: c.recordedAt,
    })),
  };
}

const batchInclude = {
  createdBy: true,
  materials: {
    include: {
      stockWithdrawal: {
        include: { stockEntry: { include: { receipt: true } } },
      },
    },
  },
  checkItems: { include: { recordedBy: true }, orderBy: { id: "asc" } },
};

productionRouter.use(authenticate, authorize("USINE", "view"));

productionRouter.get("/", async (req, res) => {
  const batches = await prisma.productionBatch.findMany({
    include: batchInclude,
    orderBy: { startDate: "desc" },
  });
  res.json({ batches: batches.map(toPublicBatch) });
});

productionRouter.get("/:id", async (req, res) => {
  const id = Number(req.params.id);
  const batch = await prisma.productionBatch.findUnique({ where: { id }, include: batchInclude });
  if (!batch) {
    return res.status(404).json({ error: "Production introuvable" });
  }
  res.json({ batch: toPublicBatch(batch) });
});

productionRouter.get("/:id/traceability", async (req, res) => {
  const id = Number(req.params.id);
  const batch = await prisma.productionBatch.findUnique({ where: { id }, include: batchInclude });
  if (!batch) {
    return res.status(404).json({ error: "Production introuvable" });
  }

  const pfStockEntry = await prisma.pFStockEntry.findUnique({
    where: { productionBatchId: id },
    include: {
      enteredBy: true,
      withdrawals: { include: { withdrawnBy: true }, orderBy: { withdrawnAt: "asc" } },
    },
  });

  res.json({
    batch: toPublicBatch(batch),
    upstream: toPublicBatch(batch).materials,
    downstream: pfStockEntry
      ? {
          quantityEntered: pfStockEntry.quantity,
          enteredAt: pfStockEntry.enteredAt,
          enteredBy: toPublicUserRef(pfStockEntry.enteredBy),
          shipments: pfStockEntry.withdrawals.map((w) => ({
            id: w.id,
            quantity: w.quantity,
            destination: w.destination,
            driverName: w.driverName,
            vehiclePlate: w.vehiclePlate,
            labelingConform: w.labelingConform,
            packagingConform: w.packagingConform,
            withdrawnAt: w.withdrawnAt,
            withdrawnBy: toPublicUserRef(w.withdrawnBy),
          })),
        }
      : null,
  });
});

productionRouter.post("/", authorize("USINE", "edit"), async (req, res) => {
  const parsed = batchSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Données invalides" });
  }
  const { materials, ...batchData } = parsed.data;

  try {
    const batch = await prisma.$transaction(async (tx) => {
      const created = await tx.productionBatch.create({
        data: { ...batchData, createdById: req.user.id },
      });

      for (const line of materials) {
        const entry = await tx.stockEntry.findUnique({
          where: { id: line.stockEntryId },
          include: { withdrawals: true },
        });
        if (!entry) {
          throw new Error(`Lot de stock #${line.stockEntryId} introuvable`);
        }
        const alreadyWithdrawn = entry.withdrawals.reduce((sum, w) => sum + w.quantity, 0);
        const remaining = entry.quantity - alreadyWithdrawn;
        if (line.quantity > remaining) {
          throw new Error(`Stock insuffisant pour le lot #${line.stockEntryId} (disponible : ${remaining})`);
        }

        const withdrawal = await tx.stockWithdrawal.create({
          data: {
            stockEntryId: line.stockEntryId,
            quantity: line.quantity,
            reason: `Production - Lot ${batchData.lotNumber}`,
            withdrawnById: req.user.id,
          },
        });

        await tx.productionMaterialUsage.create({
          data: { productionBatchId: created.id, stockWithdrawalId: withdrawal.id },
        });
      }

      return tx.productionBatch.findUnique({ where: { id: created.id }, include: batchInclude });
    });

    res.status(201).json({ batch: toPublicBatch(batch) });
  } catch (err) {
    res.status(400).json({ error: err.message || "Impossible de lancer la production" });
  }
});

function requireStage(res, existing, expectedStage) {
  if (existing.status !== "EN_COURS") {
    res.status(400).json({ error: "Cette production n'est plus en cours" });
    return false;
  }
  if (existing.stage !== expectedStage) {
    res.status(400).json({ error: "Cette étape ne correspond pas à l'étape actuelle de la production" });
    return false;
  }
  return true;
}

async function createChecks(tx, batchId, stage, checks, userId) {
  if (checks.length === 0) return;
  await tx.productionCheckItem.createMany({
    data: checks.map((c) => ({
      productionBatchId: batchId,
      stage,
      section: c.section,
      label: c.label,
      criterion: c.criterion,
      result: c.result,
      isConform: c.isConform,
      recordedById: userId,
    })),
  });
}

productionRouter.patch("/:id/complete-pesee", authorize("USINE", "edit"), async (req, res) => {
  const id = Number(req.params.id);
  const parsed = peseeStageSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Données invalides" });
  }

  const existing = await prisma.productionBatch.findUnique({ where: { id } });
  if (!existing) return res.status(404).json({ error: "Production introuvable" });
  if (!requireStage(res, existing, "PESEE")) return;

  const batch = await prisma.$transaction(async (tx) => {
    await createChecks(tx, id, "PESEE", parsed.data.checks, req.user.id);
    return tx.productionBatch.update({
      where: { id },
      data: { peseeEquipment: parsed.data.equipment, stage: "MELANGE" },
      include: batchInclude,
    });
  });

  res.json({ batch: toPublicBatch(batch) });
});

productionRouter.patch("/:id/complete-melange", authorize("USINE", "edit"), async (req, res) => {
  const id = Number(req.params.id);
  const parsed = melangeStageSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Données invalides" });
  }

  const existing = await prisma.productionBatch.findUnique({ where: { id } });
  if (!existing) return res.status(404).json({ error: "Production introuvable" });
  if (!requireStage(res, existing, "MELANGE")) return;

  const batch = await prisma.$transaction(async (tx) => {
    await createChecks(tx, id, "MELANGE", parsed.data.checks, req.user.id);
    return tx.productionBatch.update({
      where: { id },
      data: {
        melangeEquipment: parsed.data.equipment,
        melangeNotes: parsed.data.notes,
        stage: "CONDITIONNEMENT",
      },
      include: batchInclude,
    });
  });

  res.json({ batch: toPublicBatch(batch) });
});

productionRouter.patch("/:id/complete-conditionnement", authorize("USINE", "edit"), async (req, res) => {
  const id = Number(req.params.id);
  const parsed = conditionnementStageSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Données invalides" });
  }

  const existing = await prisma.productionBatch.findUnique({ where: { id } });
  if (!existing) return res.status(404).json({ error: "Production introuvable" });
  if (!requireStage(res, existing, "CONDITIONNEMENT")) return;

  const batch = await prisma.$transaction(async (tx) => {
    await createChecks(tx, id, "CONDITIONNEMENT", parsed.data.checks, req.user.id);
    return tx.productionBatch.update({
      where: { id },
      data: {
        conditionnementEquipment: parsed.data.equipment,
        conditionnementNotes: parsed.data.notes,
        packaging: parsed.data.packaging,
        fillingFilledCount: parsed.data.fillingFilledCount,
        fillingFilledRemaining: parsed.data.fillingFilledRemaining,
        fillingLabeledCount: parsed.data.fillingLabeledCount,
        fillingLabeledRemaining: parsed.data.fillingLabeledRemaining,
        stage: "CONTROLE_FINAL",
      },
      include: batchInclude,
    });
  });

  res.json({ batch: toPublicBatch(batch) });
});

productionRouter.patch("/:id/back-stage", authorize("USINE", "edit"), async (req, res) => {
  const id = Number(req.params.id);

  const existing = await prisma.productionBatch.findUnique({ where: { id } });
  if (!existing) return res.status(404).json({ error: "Production introuvable" });
  if (existing.status !== "EN_COURS") {
    return res.status(400).json({ error: "Cette production n'est plus en cours" });
  }

  const currentIndex = STAGES.indexOf(existing.stage);
  if (currentIndex <= 0) {
    return res.status(400).json({ error: "Impossible de revenir en arrière depuis la première étape" });
  }
  const previousStage = STAGES[currentIndex - 1];

  const batch = await prisma.$transaction(async (tx) => {
    await tx.productionCheckItem.deleteMany({ where: { productionBatchId: id, stage: previousStage } });
    return tx.productionBatch.update({
      where: { id },
      data: { stage: previousStage },
      include: batchInclude,
    });
  });

  res.json({ batch: toPublicBatch(batch) });
});

productionRouter.patch("/:id/complete-controle-final", authorize("USINE", "edit"), async (req, res) => {
  const id = Number(req.params.id);
  const parsed = controleFinalStageSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Données invalides" });
  }
  if (parsed.data.decision === "NON_CONFORME" && !parsed.data.fncNumber) {
    return res.status(400).json({ error: "Le N° de FNC est requis en cas de non-conformité" });
  }

  const existing = await prisma.productionBatch.findUnique({ where: { id } });
  if (!existing) return res.status(404).json({ error: "Production introuvable" });
  if (!requireStage(res, existing, "CONTROLE_FINAL")) return;

  const batch = await prisma.$transaction(async (tx) => {
    await createChecks(tx, id, "CONTROLE_FINAL", parsed.data.checks, req.user.id);
    return tx.productionBatch.update({
      where: { id },
      data: {
        controlSampleSize: parsed.data.sampleSize,
        controlDate: parsed.data.controlDate,
        fncNumber: parsed.data.fncNumber,
        status: parsed.data.decision === "CONFORME" ? "LIBERE" : "REFUSE",
      },
      include: batchInclude,
    });
  });

  res.json({ batch: toPublicBatch(batch) });
});
