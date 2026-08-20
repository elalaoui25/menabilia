import { Router } from "express";
import { z } from "zod";
import { prisma } from "../config/prisma.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { toPublicUserRef } from "../utils/userRef.js";
import { upload } from "../middleware/upload.js";

export const documentationRouter = Router();

const docSchema = z.object({
  title: z.string().min(1),
  reference: z.string().optional(),
  version: z.string().min(1),
  category: z.string().optional(),
  approvedBy: z.string().optional(),
  approvedDate: z.coerce.date().optional(),
});

const docEditSchema = z.object({
  title: z.string().min(1).optional(),
  reference: z.string().optional(),
  version: z.string().min(1).optional(),
  category: z.string().optional(),
  status: z.enum(["ACTIF", "OBSOLETE"]).optional(),
  approvedBy: z.string().optional(),
  approvedDate: z.coerce.date().optional(),
});

const auditSchema = z.object({
  auditDate: z.coerce.date(),
  scope: z.string().min(1),
  auditor: z.string().min(1),
  findings: z.string().optional(),
  status: z.enum(["PLANIFIE", "REALISE", "CLOTURE"]).default("PLANIFIE"),
});

const auditEditSchema = z.object({
  auditDate: z.coerce.date().optional(),
  scope: z.string().min(1).optional(),
  auditor: z.string().min(1).optional(),
  findings: z.string().optional(),
  status: z.enum(["PLANIFIE", "REALISE", "CLOTURE"]).optional(),
});

function toPublicDocument(d) {
  return {
    id: d.id,
    title: d.title,
    reference: d.reference,
    version: d.version,
    category: d.category,
    status: d.status,
    approvedBy: d.approvedBy,
    approvedDate: d.approvedDate,
    file: d.file,
    fileOriginalName: d.fileOriginalName,
    createdBy: toPublicUserRef(d.createdBy),
    createdAt: d.createdAt,
  };
}

function toPublicAudit(a) {
  return {
    id: a.id,
    auditDate: a.auditDate,
    scope: a.scope,
    auditor: a.auditor,
    findings: a.findings,
    status: a.status,
    createdBy: toPublicUserRef(a.createdBy),
    createdAt: a.createdAt,
  };
}

documentationRouter.use(authenticate, authorize("USINE", "view"));

documentationRouter.get("/documents", async (req, res) => {
  const docs = await prisma.qualityDocument.findMany({
    include: { createdBy: true },
    orderBy: { title: "asc" },
  });
  res.json({ documents: docs.map(toPublicDocument) });
});

documentationRouter.post("/documents", authorize("USINE", "edit"), async (req, res) => {
  const parsed = docSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Données invalides" });
  }

  const doc = await prisma.qualityDocument.create({
    data: { ...parsed.data, createdById: req.user.id },
    include: { createdBy: true },
  });

  res.status(201).json({ document: toPublicDocument(doc) });
});

documentationRouter.patch("/documents/:id", authorize("USINE", "edit"), async (req, res) => {
  const id = Number(req.params.id);
  const parsed = docEditSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Données invalides" });
  }

  const existing = await prisma.qualityDocument.findUnique({ where: { id } });
  if (!existing) {
    return res.status(404).json({ error: "Document introuvable" });
  }

  const doc = await prisma.qualityDocument.update({
    where: { id },
    data: parsed.data,
    include: { createdBy: true },
  });

  res.json({ document: toPublicDocument(doc) });
});

documentationRouter.post(
  "/documents/:id/file",
  authorize("USINE", "edit"),
  upload.single("file"),
  async (req, res) => {
    const id = Number(req.params.id);
    if (!req.file) {
      return res.status(400).json({ error: "Aucun fichier reçu" });
    }

    const existing = await prisma.qualityDocument.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ error: "Document introuvable" });
    }

    const doc = await prisma.qualityDocument.update({
      where: { id },
      data: { file: req.file.filename, fileOriginalName: req.file.originalname },
      include: { createdBy: true },
    });

    res.status(201).json({ document: toPublicDocument(doc) });
  }
);

documentationRouter.get("/audits", async (req, res) => {
  const audits = await prisma.internalAudit.findMany({
    include: { createdBy: true },
    orderBy: { auditDate: "desc" },
  });
  res.json({ audits: audits.map(toPublicAudit) });
});

documentationRouter.post("/audits", authorize("USINE", "edit"), async (req, res) => {
  const parsed = auditSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Données invalides" });
  }

  const audit = await prisma.internalAudit.create({
    data: { ...parsed.data, createdById: req.user.id },
    include: { createdBy: true },
  });

  res.status(201).json({ audit: toPublicAudit(audit) });
});

documentationRouter.patch("/audits/:id", authorize("USINE", "edit"), async (req, res) => {
  const id = Number(req.params.id);
  const parsed = auditEditSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Données invalides" });
  }

  const existing = await prisma.internalAudit.findUnique({ where: { id } });
  if (!existing) {
    return res.status(404).json({ error: "Audit introuvable" });
  }

  const audit = await prisma.internalAudit.update({
    where: { id },
    data: parsed.data,
    include: { createdBy: true },
  });

  res.json({ audit: toPublicAudit(audit) });
});
