import { Router } from "express";
import { z } from "zod";
import { prisma } from "../config/prisma.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { toPublicUserRef } from "../utils/userRef.js";

export const formationRouter = Router();

const PLAN_STATUSES = ["PLANIFIE", "REALISE", "REPORTE", "ANNULE"];

const moduleSchema = z.object({
  title: z.string().min(1),
  objective: z.string().optional(),
  targetAudience: z.string().optional(),
  durationHours: z.coerce.number().positive().optional(),
  recyclingMonths: z.coerce.number().int().positive().optional(),
});

const moduleEditSchema = z.object({
  title: z.string().min(1).optional(),
  objective: z.string().optional(),
  targetAudience: z.string().optional(),
  durationHours: z.coerce.number().positive().optional(),
  recyclingMonths: z.coerce.number().int().positive().optional(),
  isActive: z.boolean().optional(),
});

const planEntrySchema = z.object({
  moduleId: z.coerce.number().int(),
  year: z.coerce.number().int(),
  plannedPeriod: z.string().optional(),
  targetGroup: z.string().optional(),
});

const planEntryEditSchema = z.object({
  plannedPeriod: z.string().optional(),
  targetGroup: z.string().optional(),
  status: z.enum(PLAN_STATUSES).optional(),
});

const sessionSchema = z.object({
  sessionDate: z.coerce.date(),
  trainer: z.string().optional(),
  location: z.string().optional(),
  notes: z.string().optional(),
});

const attendeeSchema = z.object({
  employeeId: z.coerce.number().int(),
});

const RATINGS_4 = ["PAS_DU_TOUT", "PEU", "MOYEN", "TOUT_A_FAIT"];
const MASTERY_LEVELS = ["BIEN_MAITRISEE", "MAITRISEE", "PEU_MAITRISEE", "NON_MAITRISEE"];

const hotEvalAnswerSchema = z.object({
  section: z.string().min(1),
  criterion: z.string().min(1),
  rating: z.enum(RATINGS_4),
});

const hotEvalSchema = z.object({
  answers: z.array(hotEvalAnswerSchema).min(1),
  evalDate: z.coerce.date().optional(),
});

const coldEvalObjectiveSchema = z.object({
  objective: z.string().min(1),
  masteryLevel: z.enum(MASTERY_LEVELS),
});

const coldEvalSchema = z.object({
  objectives: z.array(coldEvalObjectiveSchema).default([]),
  observations: z.string().optional(),
  rhAppreciation: z.string().optional(),
  qualityVisa: z.string().optional(),
  rhVisa: z.string().optional(),
  evalDate: z.coerce.date().optional(),
});

function toPublicModule(m) {
  return {
    id: m.id,
    title: m.title,
    objective: m.objective,
    targetAudience: m.targetAudience,
    durationHours: m.durationHours,
    recyclingMonths: m.recyclingMonths,
    isActive: m.isActive,
    createdBy: toPublicUserRef(m.createdBy),
    createdAt: m.createdAt,
  };
}

function toPublicAttendee(a) {
  return {
    id: a.id,
    employee: a.employee ? { id: a.employee.id, firstName: a.employee.firstName, lastName: a.employee.lastName } : undefined,
    hotEvalDate: a.hotEvalDate,
    hotEvalAnswers: (a.hotEvalAnswers ?? []).map((h) => ({ id: h.id, section: h.section, criterion: h.criterion, rating: h.rating })),
    coldEvalDate: a.coldEvalDate,
    coldEvalObservations: a.coldEvalObservations,
    coldEvalRHAppreciation: a.coldEvalRHAppreciation,
    coldEvalQualityVisa: a.coldEvalQualityVisa,
    coldEvalRHVisa: a.coldEvalRHVisa,
    coldEvalObjectives: (a.coldEvalObjectives ?? []).map((o) => ({ id: o.id, objective: o.objective, masteryLevel: o.masteryLevel })),
  };
}

function toPublicSession(s) {
  return {
    id: s.id,
    planEntryId: s.planEntryId,
    sessionDate: s.sessionDate,
    trainer: s.trainer,
    location: s.location,
    notes: s.notes,
    createdBy: toPublicUserRef(s.createdBy),
    createdAt: s.createdAt,
    ...(s.attendees && { attendees: s.attendees.map(toPublicAttendee) }),
  };
}

function toPublicPlanEntry(p) {
  return {
    id: p.id,
    moduleId: p.moduleId,
    module: p.module ? { id: p.module.id, title: p.module.title } : undefined,
    year: p.year,
    plannedPeriod: p.plannedPeriod,
    targetGroup: p.targetGroup,
    status: p.status,
    createdBy: toPublicUserRef(p.createdBy),
    createdAt: p.createdAt,
    ...(p.sessions && { sessions: p.sessions.map(toPublicSession) }),
  };
}

const moduleInclude = { createdBy: true };
const planEntryInclude = { createdBy: true, module: true };
const attendeeInclude = { employee: true, hotEvalAnswers: true, coldEvalObjectives: true };
const planEntryDetailInclude = {
  ...planEntryInclude,
  sessions: {
    include: { createdBy: true, attendees: { include: attendeeInclude } },
    orderBy: { sessionDate: "desc" },
  },
};
const sessionDetailInclude = {
  createdBy: true,
  attendees: { include: attendeeInclude },
  planEntry: { include: { module: true } },
};

formationRouter.use(authenticate, authorize("USINE", "view"));

formationRouter.get("/modules", async (req, res) => {
  const modules = await prisma.trainingModule.findMany({
    include: moduleInclude,
    orderBy: { title: "asc" },
  });
  res.json({ modules: modules.map(toPublicModule) });
});

formationRouter.post("/modules", authorize("USINE", "edit"), async (req, res) => {
  const parsed = moduleSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Données invalides" });
  }

  const trainingModule = await prisma.trainingModule.create({
    data: { ...parsed.data, createdById: req.user.id },
    include: moduleInclude,
  });

  res.status(201).json({ module: toPublicModule(trainingModule) });
});

formationRouter.patch("/modules/:id", authorize("USINE", "edit"), async (req, res) => {
  const id = Number(req.params.id);
  const parsed = moduleEditSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Données invalides" });
  }

  const existing = await prisma.trainingModule.findUnique({ where: { id } });
  if (!existing) {
    return res.status(404).json({ error: "Module de formation introuvable" });
  }

  const trainingModule = await prisma.trainingModule.update({
    where: { id },
    data: parsed.data,
    include: moduleInclude,
  });

  res.json({ module: toPublicModule(trainingModule) });
});

formationRouter.get("/plan", async (req, res) => {
  const entries = await prisma.trainingPlanEntry.findMany({
    include: planEntryInclude,
    orderBy: [{ year: "desc" }, { createdAt: "desc" }],
  });
  res.json({ entries: entries.map(toPublicPlanEntry) });
});

formationRouter.get("/plan/:id", async (req, res) => {
  const id = Number(req.params.id);
  const entry = await prisma.trainingPlanEntry.findUnique({ where: { id }, include: planEntryDetailInclude });
  if (!entry) {
    return res.status(404).json({ error: "Entrée de plan introuvable" });
  }
  res.json({ entry: toPublicPlanEntry(entry) });
});

formationRouter.post("/plan", authorize("USINE", "edit"), async (req, res) => {
  const parsed = planEntrySchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Données invalides" });
  }

  const trainingModule = await prisma.trainingModule.findUnique({ where: { id: parsed.data.moduleId } });
  if (!trainingModule) {
    return res.status(404).json({ error: "Module de formation introuvable" });
  }

  const entry = await prisma.trainingPlanEntry.create({
    data: { ...parsed.data, createdById: req.user.id },
    include: planEntryInclude,
  });

  res.status(201).json({ entry: toPublicPlanEntry(entry) });
});

formationRouter.patch("/plan/:id", authorize("USINE", "edit"), async (req, res) => {
  const id = Number(req.params.id);
  const parsed = planEntryEditSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Données invalides" });
  }

  const existing = await prisma.trainingPlanEntry.findUnique({ where: { id } });
  if (!existing) {
    return res.status(404).json({ error: "Entrée de plan introuvable" });
  }

  const entry = await prisma.trainingPlanEntry.update({
    where: { id },
    data: parsed.data,
    include: planEntryDetailInclude,
  });

  res.json({ entry: toPublicPlanEntry(entry) });
});

formationRouter.post("/plan/:id/sessions", authorize("USINE", "edit"), async (req, res) => {
  const id = Number(req.params.id);
  const parsed = sessionSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Données invalides" });
  }

  const existing = await prisma.trainingPlanEntry.findUnique({ where: { id } });
  if (!existing) {
    return res.status(404).json({ error: "Entrée de plan introuvable" });
  }

  await prisma.$transaction(async (tx) => {
    await tx.trainingSession.create({
      data: { planEntryId: id, ...parsed.data, createdById: req.user.id },
    });
    if (existing.status === "PLANIFIE") {
      await tx.trainingPlanEntry.update({ where: { id }, data: { status: "REALISE" } });
    }
  });

  const entry = await prisma.trainingPlanEntry.findUnique({ where: { id }, include: planEntryDetailInclude });
  res.status(201).json({ entry: toPublicPlanEntry(entry) });
});

formationRouter.get("/attendees", async (req, res) => {
  const attendees = await prisma.trainingAttendee.findMany({
    include: {
      ...attendeeInclude,
      session: { include: { planEntry: { include: { module: true } } } },
    },
    orderBy: { session: { sessionDate: "desc" } },
  });

  res.json({
    attendees: attendees.map((a) => ({
      ...toPublicAttendee(a),
      session: {
        id: a.session.id,
        sessionDate: a.session.sessionDate,
        module: { id: a.session.planEntry.module.id, title: a.session.planEntry.module.title },
      },
    })),
  });
});

formationRouter.get("/attendees/:id", async (req, res) => {
  const id = Number(req.params.id);
  const attendee = await prisma.trainingAttendee.findUnique({
    where: { id },
    include: {
      ...attendeeInclude,
      session: { include: { planEntry: { include: { module: true } } } },
    },
  });
  if (!attendee) {
    return res.status(404).json({ error: "Participant introuvable" });
  }

  res.json({
    attendee: {
      ...toPublicAttendee(attendee),
      session: {
        id: attendee.session.id,
        sessionDate: attendee.session.sessionDate,
        module: { id: attendee.session.planEntry.module.id, title: attendee.session.planEntry.module.title },
      },
    },
  });
});

formationRouter.get("/sessions/:id", async (req, res) => {
  const id = Number(req.params.id);
  const session = await prisma.trainingSession.findUnique({ where: { id }, include: sessionDetailInclude });
  if (!session) {
    return res.status(404).json({ error: "Session introuvable" });
  }
  res.json({
    session: {
      ...toPublicSession(session),
      planEntry: session.planEntry
        ? { id: session.planEntry.id, year: session.planEntry.year, module: { id: session.planEntry.module.id, title: session.planEntry.module.title } }
        : undefined,
    },
  });
});

formationRouter.post("/sessions/:id/attendees", authorize("USINE", "edit"), async (req, res) => {
  const id = Number(req.params.id);
  const parsed = attendeeSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Données invalides" });
  }

  const session = await prisma.trainingSession.findUnique({ where: { id } });
  if (!session) {
    return res.status(404).json({ error: "Session introuvable" });
  }

  const existingAttendee = await prisma.trainingAttendee.findUnique({
    where: { sessionId_employeeId: { sessionId: id, employeeId: parsed.data.employeeId } },
  });
  if (existingAttendee) {
    return res.status(409).json({ error: "Cet employé est déjà inscrit à cette session" });
  }

  await prisma.trainingAttendee.create({
    data: { sessionId: id, employeeId: parsed.data.employeeId },
  });

  const updated = await prisma.trainingSession.findUnique({ where: { id }, include: sessionDetailInclude });
  res.status(201).json({ session: toPublicSession(updated) });
});

formationRouter.patch("/attendees/:id/hot-eval", authorize("USINE", "edit"), async (req, res) => {
  const id = Number(req.params.id);
  const parsed = hotEvalSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Données invalides" });
  }

  const existing = await prisma.trainingAttendee.findUnique({ where: { id } });
  if (!existing) {
    return res.status(404).json({ error: "Participant introuvable" });
  }

  await prisma.$transaction(async (tx) => {
    await tx.hotEvalAnswer.deleteMany({ where: { attendeeId: id } });
    await tx.hotEvalAnswer.createMany({
      data: parsed.data.answers.map((a) => ({ attendeeId: id, section: a.section, criterion: a.criterion, rating: a.rating })),
    });
    await tx.trainingAttendee.update({
      where: { id },
      data: { hotEvalDate: parsed.data.evalDate ?? new Date() },
    });
  });

  const session = await prisma.trainingSession.findUnique({ where: { id: existing.sessionId }, include: sessionDetailInclude });
  res.json({ session: toPublicSession(session) });
});

formationRouter.patch("/attendees/:id/cold-eval", authorize("USINE", "edit"), async (req, res) => {
  const id = Number(req.params.id);
  const parsed = coldEvalSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Données invalides" });
  }

  const existing = await prisma.trainingAttendee.findUnique({ where: { id } });
  if (!existing) {
    return res.status(404).json({ error: "Participant introuvable" });
  }

  await prisma.$transaction(async (tx) => {
    await tx.coldEvalObjective.deleteMany({ where: { attendeeId: id } });
    if (parsed.data.objectives.length > 0) {
      await tx.coldEvalObjective.createMany({
        data: parsed.data.objectives.map((o) => ({ attendeeId: id, objective: o.objective, masteryLevel: o.masteryLevel })),
      });
    }
    await tx.trainingAttendee.update({
      where: { id },
      data: {
        coldEvalDate: parsed.data.evalDate ?? new Date(),
        coldEvalObservations: parsed.data.observations,
        coldEvalRHAppreciation: parsed.data.rhAppreciation,
        coldEvalQualityVisa: parsed.data.qualityVisa,
        coldEvalRHVisa: parsed.data.rhVisa,
      },
    });
  });

  const session = await prisma.trainingSession.findUnique({ where: { id: existing.sessionId }, include: sessionDetailInclude });
  res.json({ session: toPublicSession(session) });
});
