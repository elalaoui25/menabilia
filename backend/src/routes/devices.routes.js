import { Router } from "express";
import { z } from "zod";
import { prisma } from "../config/prisma.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { toPublicUserRef } from "../utils/userRef.js";
import { upload } from "../middleware/upload.js";

export const devicesRouter = Router();

const ALERT_WINDOW_DAYS = 30;

const deviceSchema = z.object({
  name: z.string().min(1),
  reference: z.string().optional(),
  serialNumber: z.string().optional(),
  location: z.string().optional(),
  calibrationFrequencyMonths: z.coerce.number().int().positive(),
});

const deviceEditSchema = z.object({
  name: z.string().min(1).optional(),
  reference: z.string().optional(),
  serialNumber: z.string().optional(),
  location: z.string().optional(),
  calibrationFrequencyMonths: z.coerce.number().int().positive().optional(),
  status: z.enum(["ACTIF", "HORS_SERVICE"]).optional(),
});

const calibrationSchema = z.object({
  calibrationDate: z.coerce.date(),
  nextDueDate: z.coerce.date(),
  provider: z.string().optional(),
  certificateNumber: z.string().optional(),
  isConform: z.boolean().default(true),
  notes: z.string().optional(),
});

function alertLevel(device) {
  if (device.status === "HORS_SERVICE") return "HORS_SERVICE";
  if (!device.nextCalibrationDate) return "AUCUN_ETALONNAGE";
  const now = new Date();
  const windowEnd = new Date(now.getTime() + ALERT_WINDOW_DAYS * 24 * 60 * 60 * 1000);
  const due = new Date(device.nextCalibrationDate);
  if (due < now) return "EN_RETARD";
  if (due <= windowEnd) return "BIENTOT";
  return "A_JOUR";
}

function toPublicDevice(device) {
  return {
    id: device.id,
    name: device.name,
    reference: device.reference,
    serialNumber: device.serialNumber,
    location: device.location,
    calibrationFrequencyMonths: device.calibrationFrequencyMonths,
    lastCalibrationDate: device.lastCalibrationDate,
    nextCalibrationDate: device.nextCalibrationDate,
    status: device.status,
    alertLevel: alertLevel(device),
    createdBy: toPublicUserRef(device.createdBy),
    createdAt: device.createdAt,
    ...(device.calibrations && {
      calibrations: device.calibrations.map((c) => ({
        id: c.id,
        calibrationDate: c.calibrationDate,
        nextDueDate: c.nextDueDate,
        provider: c.provider,
        certificateNumber: c.certificateNumber,
        isConform: c.isConform,
        notes: c.notes,
        reportFile: c.reportFile,
        reportOriginalName: c.reportOriginalName,
        recordedBy: toPublicUserRef(c.recordedBy),
        recordedAt: c.recordedAt,
      })),
    }),
  };
}

const deviceInclude = { createdBy: true };
const deviceDetailInclude = {
  ...deviceInclude,
  calibrations: { include: { recordedBy: true }, orderBy: { calibrationDate: "desc" } },
};

devicesRouter.use(authenticate, authorize("USINE", "view"));

devicesRouter.get("/", async (req, res) => {
  const devices = await prisma.measuringDevice.findMany({
    include: deviceInclude,
    orderBy: { nextCalibrationDate: "asc" },
  });
  res.json({ devices: devices.map(toPublicDevice) });
});

devicesRouter.get("/:id", async (req, res) => {
  const id = Number(req.params.id);
  const device = await prisma.measuringDevice.findUnique({ where: { id }, include: deviceDetailInclude });
  if (!device) {
    return res.status(404).json({ error: "Appareil introuvable" });
  }
  res.json({ device: toPublicDevice(device) });
});

devicesRouter.post("/", authorize("USINE", "edit"), async (req, res) => {
  const parsed = deviceSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Données invalides" });
  }

  const device = await prisma.measuringDevice.create({
    data: { ...parsed.data, createdById: req.user.id },
    include: deviceInclude,
  });

  res.status(201).json({ device: toPublicDevice(device) });
});

devicesRouter.patch("/:id", authorize("USINE", "edit"), async (req, res) => {
  const id = Number(req.params.id);
  const parsed = deviceEditSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Données invalides" });
  }

  const existing = await prisma.measuringDevice.findUnique({ where: { id } });
  if (!existing) {
    return res.status(404).json({ error: "Appareil introuvable" });
  }

  const device = await prisma.measuringDevice.update({
    where: { id },
    data: parsed.data,
    include: deviceInclude,
  });

  res.json({ device: toPublicDevice(device) });
});

devicesRouter.delete("/:id", authorize("USINE", "edit"), async (req, res) => {
  const id = Number(req.params.id);

  const existing = await prisma.measuringDevice.findUnique({
    where: { id },
    include: { calibrations: true },
  });
  if (!existing) {
    return res.status(404).json({ error: "Appareil introuvable" });
  }
  if (existing.calibrations.length > 0) {
    return res.status(400).json({ error: "Cet appareil a un historique d'étalonnage, suppression impossible" });
  }

  await prisma.measuringDevice.delete({ where: { id } });
  res.status(204).end();
});

devicesRouter.post("/:id/calibrations", authorize("USINE", "edit"), async (req, res) => {
  const id = Number(req.params.id);
  const parsed = calibrationSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Données invalides" });
  }

  const existing = await prisma.measuringDevice.findUnique({ where: { id } });
  if (!existing) {
    return res.status(404).json({ error: "Appareil introuvable" });
  }

  const device = await prisma.$transaction(async (tx) => {
    await tx.calibrationRecord.create({
      data: {
        deviceId: id,
        calibrationDate: parsed.data.calibrationDate,
        nextDueDate: parsed.data.nextDueDate,
        provider: parsed.data.provider,
        certificateNumber: parsed.data.certificateNumber,
        isConform: parsed.data.isConform,
        notes: parsed.data.notes,
        recordedById: req.user.id,
      },
    });

    return tx.measuringDevice.update({
      where: { id },
      data: {
        lastCalibrationDate: parsed.data.calibrationDate,
        nextCalibrationDate: parsed.data.nextDueDate,
      },
      include: deviceDetailInclude,
    });
  });

  res.status(201).json({ device: toPublicDevice(device) });
});

devicesRouter.post(
  "/calibrations/:calibrationId/report",
  authorize("USINE", "edit"),
  upload.single("file"),
  async (req, res) => {
    const calibrationId = Number(req.params.calibrationId);
    if (!req.file) {
      return res.status(400).json({ error: "Aucun fichier reçu" });
    }

    const existing = await prisma.calibrationRecord.findUnique({ where: { id: calibrationId } });
    if (!existing) {
      return res.status(404).json({ error: "Étalonnage introuvable" });
    }

    await prisma.calibrationRecord.update({
      where: { id: calibrationId },
      data: { reportFile: req.file.filename, reportOriginalName: req.file.originalname },
    });

    const device = await prisma.measuringDevice.findUnique({
      where: { id: existing.deviceId },
      include: deviceDetailInclude,
    });

    res.status(201).json({ device: toPublicDevice(device) });
  }
);
