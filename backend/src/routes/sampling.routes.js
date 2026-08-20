import { Router } from "express";
import { z } from "zod";
import { prisma } from "../config/prisma.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { toPublicUserRef } from "../utils/userRef.js";

export const samplingRouter = Router();

const CONFORMITIES = ["CONFORME", "NON_CONFORME"];

const characteristicSchema = z.object({
  parameter: z.string().min(1),
  specification: z.string().optional(),
  result: z.string().min(1),
  isConform: z.boolean().optional(),
});

const sampleSchema = z.object({
  analyzedAt: z.coerce.date(),
  analyzedByName: z.string().min(1),
  conformity: z.enum(CONFORMITIES),
  observations: z.string().optional(),
  characteristics: z.array(characteristicSchema).min(1),
});

function toPublicReceiptRef(r) {
  return r ? { id: r.id, productName: r.productName, supplier: r.supplier, lotNumber: r.lotNumber } : null;
}

function toPublicCharacteristic(c) {
  return {
    id: c.id,
    parameter: c.parameter,
    specification: c.specification,
    result: c.result,
    isConform: c.isConform,
  };
}

function toPublicSample(s) {
  return {
    id: s.id,
    materialReceipt: toPublicReceiptRef(s.materialReceipt),
    analyzedAt: s.analyzedAt,
    analyzedByName: s.analyzedByName,
    conformity: s.conformity,
    observations: s.observations,
    createdBy: toPublicUserRef(s.createdBy),
    createdAt: s.createdAt,
    characteristics: (s.characteristics ?? []).map(toPublicCharacteristic),
  };
}

const sampleInclude = { materialReceipt: true, createdBy: true, characteristics: true };

samplingRouter.use(authenticate, authorize("USINE", "view"));

samplingRouter.get("/", async (req, res) => {
  const materialReceiptId = req.query.materialReceiptId ? Number(req.query.materialReceiptId) : undefined;
  const samples = await prisma.materialSample.findMany({
    where: materialReceiptId ? { materialReceiptId } : undefined,
    include: sampleInclude,
    orderBy: { analyzedAt: "desc" },
  });
  res.json({ samples: samples.map(toPublicSample) });
});

samplingRouter.get("/:id", async (req, res) => {
  const id = Number(req.params.id);
  const sample = await prisma.materialSample.findUnique({ where: { id }, include: sampleInclude });
  if (!sample) {
    return res.status(404).json({ error: "Échantillon introuvable" });
  }
  res.json({ sample: toPublicSample(sample) });
});

samplingRouter.post("/receipts/:receiptId", authorize("USINE", "edit"), async (req, res) => {
  const receiptId = Number(req.params.receiptId);
  const parsed = sampleSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Données invalides" });
  }

  const receipt = await prisma.materialReceipt.findUnique({ where: { id: receiptId } });
  if (!receipt) {
    return res.status(404).json({ error: "Fiche de réception introuvable" });
  }

  const sample = await prisma.materialSample.create({
    data: {
      materialReceiptId: receiptId,
      analyzedAt: parsed.data.analyzedAt,
      analyzedByName: parsed.data.analyzedByName,
      conformity: parsed.data.conformity,
      observations: parsed.data.observations,
      createdById: req.user.id,
      characteristics: { createMany: { data: parsed.data.characteristics } },
    },
    include: sampleInclude,
  });

  res.status(201).json({ sample: toPublicSample(sample) });
});
