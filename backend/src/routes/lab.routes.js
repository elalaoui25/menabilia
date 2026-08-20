import { Router } from "express";
import { z } from "zod";
import { prisma } from "../config/prisma.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { toPublicUserRef } from "../utils/userRef.js";

export const labRouter = Router();

const STATUSES = ["A_TESTER", "CONFORME", "NON_CONFORME"];

const planSchema = z.object({
  productionBatchId: z.coerce.number().int(),
  parameter: z.string().min(1),
  specification: z.string().min(1),
  method: z.string().optional(),
  sampleSize: z.string().optional(),
});

const resultSchema = z.object({
  resultValue: z.string().min(1),
  status: z.enum(STATUSES),
  interpretation: z.string().optional(),
});

function toPublicResult(r) {
  return {
    id: r.id,
    resultValue: r.resultValue,
    status: r.status,
    interpretation: r.interpretation,
    testedAt: r.testedAt,
    testedBy: toPublicUserRef(r.testedBy),
    nonConformityId: r.nonConformityId,
  };
}

function toPublicPlan(plan) {
  return {
    id: plan.id,
    productionBatchId: plan.productionBatchId,
    batch: plan.productionBatch
      ? { id: plan.productionBatch.id, lotNumber: plan.productionBatch.lotNumber, productName: plan.productionBatch.productName }
      : undefined,
    parameter: plan.parameter,
    specification: plan.specification,
    method: plan.method,
    sampleSize: plan.sampleSize,
    createdBy: toPublicUserRef(plan.createdBy),
    createdAt: plan.createdAt,
    ...(plan.results && { results: plan.results.map(toPublicResult) }),
  };
}

const planInclude = { createdBy: true, productionBatch: true };
const planDetailInclude = {
  ...planInclude,
  results: { include: { testedBy: true }, orderBy: { testedAt: "desc" } },
};

labRouter.use(authenticate, authorize("USINE", "view"));

labRouter.get("/plans", async (req, res) => {
  const plans = await prisma.labSamplingPlan.findMany({
    include: planDetailInclude,
    orderBy: { createdAt: "desc" },
  });
  res.json({ plans: plans.map(toPublicPlan) });
});

labRouter.get("/plans/:id", async (req, res) => {
  const id = Number(req.params.id);
  const plan = await prisma.labSamplingPlan.findUnique({ where: { id }, include: planDetailInclude });
  if (!plan) {
    return res.status(404).json({ error: "Plan d'échantillonnage introuvable" });
  }
  res.json({ plan: toPublicPlan(plan) });
});

labRouter.post("/plans", authorize("USINE", "edit"), async (req, res) => {
  const parsed = planSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Données invalides" });
  }

  const batch = await prisma.productionBatch.findUnique({ where: { id: parsed.data.productionBatchId } });
  if (!batch) {
    return res.status(404).json({ error: "Production introuvable" });
  }

  const plan = await prisma.labSamplingPlan.create({
    data: { ...parsed.data, createdById: req.user.id },
    include: planDetailInclude,
  });

  res.status(201).json({ plan: toPublicPlan(plan) });
});

labRouter.post("/plans/:id/results", authorize("USINE", "edit"), async (req, res) => {
  const id = Number(req.params.id);
  const parsed = resultSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Données invalides" });
  }

  const existing = await prisma.labSamplingPlan.findUnique({ where: { id } });
  if (!existing) {
    return res.status(404).json({ error: "Plan d'échantillonnage introuvable" });
  }

  await prisma.labResult.create({
    data: {
      planId: id,
      resultValue: parsed.data.resultValue,
      status: parsed.data.status,
      interpretation: parsed.data.interpretation,
      testedById: req.user.id,
    },
  });

  const plan = await prisma.labSamplingPlan.findUnique({ where: { id }, include: planDetailInclude });
  res.status(201).json({ plan: toPublicPlan(plan) });
});

labRouter.post("/results/:resultId/trigger-nc", authorize("USINE", "edit"), async (req, res) => {
  const resultId = Number(req.params.resultId);

  const result = await prisma.labResult.findUnique({
    where: { id: resultId },
    include: { plan: { include: { productionBatch: true } } },
  });
  if (!result) {
    return res.status(404).json({ error: "Résultat introuvable" });
  }
  if (result.nonConformityId) {
    return res.status(400).json({ error: "Une action corrective a déjà été déclenchée pour ce résultat" });
  }
  if (result.status !== "NON_CONFORME") {
    return res.status(400).json({ error: "Seul un résultat non conforme peut déclencher une action corrective" });
  }

  const { plan } = result;
  const batchLabel = plan.productionBatch ? `Lot ${plan.productionBatch.lotNumber} — ${plan.productionBatch.productName}` : "";

  const nc = await prisma.$transaction(async (tx) => {
    const created = await tx.nonConformity.create({
      data: {
        source: "LABORATOIRE",
        referenceLabel: batchLabel,
        title: `Résultat non conforme — ${plan.parameter}`,
        description: `Paramètre : ${plan.parameter}\nSpécification : ${plan.specification}\nRésultat obtenu : ${result.resultValue}${result.interpretation ? `\nInterprétation : ${result.interpretation}` : ""}`,
        severity: "MAJEURE",
        detectedById: req.user.id,
      },
    });
    await tx.labResult.update({ where: { id: resultId }, data: { nonConformityId: created.id } });
    return created;
  });

  res.status(201).json({ nonConformityId: nc.id });
});
