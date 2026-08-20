import { Router } from "express";
import { z } from "zod";
import { prisma } from "../config/prisma.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { toPublicUserRef } from "../utils/userRef.js";
import { upload } from "../middleware/upload.js";

export const leaveRouter = Router();

const LEAVE_TYPES = ["CONGE", "MALADIE", "ABSENCE"];
const LEAVE_STATUSES = ["EN_ATTENTE", "VALIDE", "REFUSE"];

const leaveSchema = z.object({
  type: z.enum(LEAVE_TYPES),
  startDate: z.coerce.date(),
  endDate: z.coerce.date(),
  reason: z.string().optional(),
});

const decisionSchema = z.object({
  decision: z.enum(["VALIDE", "REFUSE"]),
  decidedByName: z.string().min(1),
  decisionNotes: z.string().optional(),
});

function toPublicLeave(l) {
  return {
    id: l.id,
    employee: l.employee
      ? { id: l.employee.id, firstName: l.employee.firstName, lastName: l.employee.lastName, category: l.employee.category }
      : undefined,
    type: l.type,
    startDate: l.startDate,
    endDate: l.endDate,
    reason: l.reason,
    status: l.status,
    justificatif: l.justificatif,
    justificatifOriginalName: l.justificatifOriginalName,
    decidedByName: l.decidedByName,
    decidedAt: l.decidedAt,
    decisionNotes: l.decisionNotes,
    createdBy: toPublicUserRef(l.createdBy),
    createdAt: l.createdAt,
  };
}

const leaveInclude = { employee: true, createdBy: true };

const LEAVE_MODULES = ["USINE", "DEPOT", "SAV"];

leaveRouter.use(authenticate, authorize(LEAVE_MODULES, "view"));

leaveRouter.get("/", async (req, res) => {
  const { employeeId, status } = req.query;
  const where = {};
  if (employeeId) where.employeeId = Number(employeeId);
  if (status && LEAVE_STATUSES.includes(status)) where.status = status;

  const leaves = await prisma.leaveRequest.findMany({
    where,
    include: leaveInclude,
    orderBy: { startDate: "desc" },
  });
  res.json({ leaves: leaves.map(toPublicLeave) });
});

leaveRouter.get("/:id", async (req, res) => {
  const id = Number(req.params.id);
  const leave = await prisma.leaveRequest.findUnique({ where: { id }, include: leaveInclude });
  if (!leave) {
    return res.status(404).json({ error: "Demande introuvable" });
  }
  res.json({ leave: toPublicLeave(leave) });
});

leaveRouter.post("/employees/:employeeId", authorize(LEAVE_MODULES, "edit"), async (req, res) => {
  const employeeId = Number(req.params.employeeId);
  const parsed = leaveSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Données invalides" });
  }
  if (parsed.data.endDate < parsed.data.startDate) {
    return res.status(400).json({ error: "La date de fin doit être postérieure à la date de début" });
  }

  const employee = await prisma.employee.findUnique({ where: { id: employeeId } });
  if (!employee) {
    return res.status(404).json({ error: "Employé introuvable" });
  }

  const leave = await prisma.leaveRequest.create({
    data: { employeeId, ...parsed.data, createdById: req.user.id },
    include: leaveInclude,
  });

  res.status(201).json({ leave: toPublicLeave(leave) });
});

leaveRouter.post("/:id/decide", authorize(LEAVE_MODULES, "edit"), async (req, res) => {
  const id = Number(req.params.id);
  const parsed = decisionSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Données invalides" });
  }

  const existing = await prisma.leaveRequest.findUnique({ where: { id } });
  if (!existing) {
    return res.status(404).json({ error: "Demande introuvable" });
  }
  if (existing.status !== "EN_ATTENTE") {
    return res.status(400).json({ error: "Cette demande a déjà été traitée" });
  }

  const leave = await prisma.leaveRequest.update({
    where: { id },
    data: {
      status: parsed.data.decision,
      decidedByName: parsed.data.decidedByName,
      decidedAt: new Date(),
      decisionNotes: parsed.data.decisionNotes,
    },
    include: leaveInclude,
  });

  res.json({ leave: toPublicLeave(leave) });
});

leaveRouter.post("/:id/justificatif", authorize(LEAVE_MODULES, "edit"), upload.single("file"), async (req, res) => {
  const id = Number(req.params.id);
  if (!req.file) {
    return res.status(400).json({ error: "Aucun fichier reçu" });
  }

  const existing = await prisma.leaveRequest.findUnique({ where: { id } });
  if (!existing) {
    return res.status(404).json({ error: "Demande introuvable" });
  }

  const leave = await prisma.leaveRequest.update({
    where: { id },
    data: { justificatif: req.file.filename, justificatifOriginalName: req.file.originalname },
    include: leaveInclude,
  });

  res.status(201).json({ leave: toPublicLeave(leave) });
});
