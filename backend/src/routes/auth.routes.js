import { Router } from "express";
import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { prisma } from "../config/prisma.js";
import { authenticate } from "../middleware/auth.js";
import { toPublicUser } from "../utils/serialize.js";

export const authRouter = Router();

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8, "8 caractères minimum"),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
});

const forgotPasswordSchema = z.object({
  email: z.string().email(),
});

const resetPasswordSchema = z.object({
  token: z.string().min(1),
  password: z.string().min(8, "8 caractères minimum"),
});

function hashToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

const userInclude = {
  roles: { include: { role: { include: { permissions: true } } } },
};

authRouter.post("/login", async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Email ou mot de passe invalide" });
  }

  const { email, password } = parsed.data;
  const user = await prisma.user.findUnique({ where: { email }, include: userInclude });

  if (!user || !user.isActive) {
    return res.status(401).json({ error: "Identifiants incorrects" });
  }

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) {
    return res.status(401).json({ error: "Identifiants incorrects" });
  }

  const token = jwt.sign({ sub: user.id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "8h",
  });

  res.json({ token, user: toPublicUser(user) });
});

authRouter.get("/me", authenticate, async (req, res) => {
  res.json({ user: toPublicUser(req.user) });
});

authRouter.post("/register", async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Données invalides" });
  }
  const { email, password, firstName, lastName } = parsed.data;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return res.status(409).json({ error: "Cet email est déjà utilisé" });
  }

  const hashed = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: { email, password: hashed, firstName, lastName },
    include: userInclude,
  });

  const token = jwt.sign({ sub: user.id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "8h",
  });

  res.status(201).json({ token, user: toPublicUser(user) });
});

authRouter.post("/forgot-password", async (req, res) => {
  const parsed = forgotPasswordSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Email invalide" });
  }

  const { email } = parsed.data;
  const user = await prisma.user.findUnique({ where: { email } });

  // Réponse générique dans tous les cas pour ne pas révéler si l'email existe.
  const genericResponse = {
    message: "Si un compte existe avec cet email, un lien de réinitialisation a été généré.",
  };

  if (!user || !user.isActive) {
    return res.json(genericResponse);
  }

  const rawToken = crypto.randomBytes(32).toString("hex");
  await prisma.user.update({
    where: { id: user.id },
    data: {
      resetTokenHash: hashToken(rawToken),
      resetTokenExpiresAt: new Date(Date.now() + 60 * 60 * 1000),
    },
  });

  const resetUrl = `${process.env.APP_URL || "http://localhost:5173"}/reset-password?token=${rawToken}`;
  // Pas de service d'email branché : le lien est loggé côté serveur pour le moment.
  console.log(`[reset-password] Lien pour ${email} : ${resetUrl}`);

  if (process.env.NODE_ENV !== "production") {
    return res.json({ ...genericResponse, devResetUrl: resetUrl });
  }
  res.json(genericResponse);
});

authRouter.post("/reset-password", async (req, res) => {
  const parsed = resetPasswordSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Données invalides" });
  }
  const { token, password } = parsed.data;

  const user = await prisma.user.findFirst({
    where: { resetTokenHash: hashToken(token), resetTokenExpiresAt: { gt: new Date() } },
  });

  if (!user) {
    return res.status(400).json({ error: "Lien invalide ou expiré" });
  }

  const hashed = await bcrypt.hash(password, 10);
  await prisma.user.update({
    where: { id: user.id },
    data: { password: hashed, resetTokenHash: null, resetTokenExpiresAt: null },
  });

  res.json({ message: "Mot de passe mis à jour, vous pouvez vous connecter." });
});
