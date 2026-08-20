import { Router } from "express";
import { z } from "zod";
import { prisma } from "../config/prisma.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { toPublicUserRef } from "../utils/userRef.js";
import { upload } from "../middleware/upload.js";

export const recruitmentRouter = Router();

const REQUEST_TYPES = ["REMPLACEMENT", "NOUVEAU_POSTE", "REORGANISATION"];
const EMPLOYEE_CATEGORIES = ["USINE", "ADMINISTRATION", "STOCK", "SAV", "COMMERCIAUX"];
const DOC_TYPES = [
  "FICHE_RENSEIGNEMENT",
  "GRILLE_SELECTION",
  "LETTRE_MUTATION",
  "EVALUATION_ESSAI",
  "DOSSIER_PERSONNEL",
  "PLAN_INTEGRATION",
];

const requestSchema = z.object({
  requestDate: z.coerce.date(),
  requestedByName: z.string().min(1),
  sources: z.string().optional(),
  department: z.enum(EMPLOYEE_CATEGORIES).default("USINE"),
  jobTitle: z.string().min(1),
  mission: z.string().optional(),
  trainingLevel: z.string().optional(),
  experienceRequired: z.string().optional(),
  productionHeadcount: z.string().optional(),
  requestType: z.enum(REQUEST_TYPES),
});

const visaSchema = z.object({ visaByName: z.string().min(1) });
const rejectSchema = z.object({ rejectionNotes: z.string().min(1) });
const transferSchema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  startDate: z.coerce.date().optional(),
});

function toPublicAttachment(a) {
  return {
    id: a.id,
    docType: a.docType,
    file: a.file,
    originalName: a.originalName,
    uploadedAt: a.uploadedAt,
  };
}

function toPublicRequest(r) {
  return {
    id: r.id,
    requestDate: r.requestDate,
    requestedByName: r.requestedByName,
    sources: r.sources,
    department: r.department,
    jobTitle: r.jobTitle,
    mission: r.mission,
    trainingLevel: r.trainingLevel,
    experienceRequired: r.experienceRequired,
    productionHeadcount: r.productionHeadcount,
    requestType: r.requestType,
    status: r.status,
    rhVisaByName: r.rhVisaByName,
    rhVisaAt: r.rhVisaAt,
    dgApprovalByName: r.dgApprovalByName,
    dgApprovalAt: r.dgApprovalAt,
    rejectionNotes: r.rejectionNotes,
    linkedEmployee: r.linkedEmployee
      ? { id: r.linkedEmployee.id, firstName: r.linkedEmployee.firstName, lastName: r.linkedEmployee.lastName }
      : null,
    createdBy: toPublicUserRef(r.createdBy),
    createdAt: r.createdAt,
    attachments: (r.attachments ?? []).map(toPublicAttachment),
  };
}

const requestInclude = { createdBy: true, linkedEmployee: true, attachments: true };

recruitmentRouter.use(authenticate, authorize("USINE", "view"));

recruitmentRouter.get("/", async (req, res) => {
  const requests = await prisma.recruitmentRequest.findMany({
    include: requestInclude,
    orderBy: { requestDate: "desc" },
  });
  res.json({ requests: requests.map(toPublicRequest) });
});

recruitmentRouter.get("/:id", async (req, res) => {
  const id = Number(req.params.id);
  const request = await prisma.recruitmentRequest.findUnique({ where: { id }, include: requestInclude });
  if (!request) {
    return res.status(404).json({ error: "Demande de recrutement introuvable" });
  }
  res.json({ request: toPublicRequest(request) });
});

recruitmentRouter.post("/", authorize("USINE", "edit"), async (req, res) => {
  const parsed = requestSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Données invalides" });
  }

  const request = await prisma.recruitmentRequest.create({
    data: { ...parsed.data, createdById: req.user.id },
    include: requestInclude,
  });

  res.status(201).json({ request: toPublicRequest(request) });
});

recruitmentRouter.post("/:id/validate-rh", authorize("USINE", "edit"), async (req, res) => {
  const id = Number(req.params.id);
  const parsed = visaSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Données invalides" });
  }

  const existing = await prisma.recruitmentRequest.findUnique({ where: { id } });
  if (!existing) {
    return res.status(404).json({ error: "Demande de recrutement introuvable" });
  }
  if (existing.status !== "EN_ATTENTE") {
    return res.status(400).json({ error: "Cette demande n'est plus en attente de visa RH" });
  }

  const request = await prisma.recruitmentRequest.update({
    where: { id },
    data: { status: "VALIDEE_RH", rhVisaByName: parsed.data.visaByName, rhVisaAt: new Date() },
    include: requestInclude,
  });

  res.json({ request: toPublicRequest(request) });
});

recruitmentRouter.post("/:id/approve-dg", authorize("USINE", "edit"), async (req, res) => {
  const id = Number(req.params.id);
  const parsed = visaSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Données invalides" });
  }

  const existing = await prisma.recruitmentRequest.findUnique({ where: { id } });
  if (!existing) {
    return res.status(404).json({ error: "Demande de recrutement introuvable" });
  }
  if (existing.status !== "VALIDEE_RH") {
    return res.status(400).json({ error: "Cette demande doit d'abord recevoir le visa RH" });
  }

  const request = await prisma.recruitmentRequest.update({
    where: { id },
    data: { status: "APPROUVEE_DG", dgApprovalByName: parsed.data.visaByName, dgApprovalAt: new Date() },
    include: requestInclude,
  });

  res.json({ request: toPublicRequest(request) });
});

recruitmentRouter.post("/:id/reject", authorize("USINE", "edit"), async (req, res) => {
  const id = Number(req.params.id);
  const parsed = rejectSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Données invalides" });
  }

  const existing = await prisma.recruitmentRequest.findUnique({ where: { id } });
  if (!existing) {
    return res.status(404).json({ error: "Demande de recrutement introuvable" });
  }
  if (!["EN_ATTENTE", "VALIDEE_RH"].includes(existing.status)) {
    return res.status(400).json({ error: "Cette demande ne peut plus être refusée" });
  }

  const request = await prisma.recruitmentRequest.update({
    where: { id },
    data: { status: "REFUSEE", rejectionNotes: parsed.data.rejectionNotes },
    include: requestInclude,
  });

  res.json({ request: toPublicRequest(request) });
});

recruitmentRouter.post(
  "/:id/documents/:docType",
  authorize("USINE", "edit"),
  upload.single("file"),
  async (req, res) => {
    const id = Number(req.params.id);
    const docType = req.params.docType;
    if (!DOC_TYPES.includes(docType)) {
      return res.status(400).json({ error: "Type de document invalide" });
    }
    if (!req.file) {
      return res.status(400).json({ error: "Aucun fichier reçu" });
    }

    const existing = await prisma.recruitmentRequest.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ error: "Demande de recrutement introuvable" });
    }

    await prisma.recruitmentAttachment.upsert({
      where: { requestId_docType: { requestId: id, docType } },
      create: { requestId: id, docType, file: req.file.filename, originalName: req.file.originalname },
      update: { file: req.file.filename, originalName: req.file.originalname, uploadedAt: new Date() },
    });

    const request = await prisma.recruitmentRequest.findUnique({ where: { id }, include: requestInclude });
    res.status(201).json({ request: toPublicRequest(request) });
  }
);

recruitmentRouter.post("/:id/transfer-to-personnel", authorize("USINE", "edit"), async (req, res) => {
  const id = Number(req.params.id);
  const parsed = transferSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Données invalides" });
  }

  const existing = await prisma.recruitmentRequest.findUnique({ where: { id } });
  if (!existing) {
    return res.status(404).json({ error: "Demande de recrutement introuvable" });
  }
  if (existing.status !== "APPROUVEE_DG") {
    return res.status(400).json({ error: "Seule une demande approuvée par la Direction Générale peut être transférée" });
  }
  if (existing.linkedEmployeeId) {
    return res.status(400).json({ error: "Cette demande a déjà été transférée vers le Personnel" });
  }

  const request = await prisma.$transaction(async (tx) => {
    const employee = await tx.employee.create({
      data: {
        firstName: parsed.data.firstName,
        lastName: parsed.data.lastName,
        position: existing.jobTitle,
        category: existing.department,
        startDate: parsed.data.startDate,
        createdById: req.user.id,
      },
    });
    await tx.recruitmentRequest.update({
      where: { id },
      data: { status: "TRANSFEREE", linkedEmployeeId: employee.id },
    });
    return tx.recruitmentRequest.findUnique({ where: { id }, include: requestInclude });
  });

  res.status(201).json({ request: toPublicRequest(request) });
});
