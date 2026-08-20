import jwt from "jsonwebtoken";
import { prisma } from "../config/prisma.js";

export async function authenticate(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Authentification requise" });
  }

  const token = header.slice("Bearer ".length);
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      include: { roles: { include: { role: { include: { permissions: true } } } } },
    });

    if (!user || !user.isActive) {
      return res.status(401).json({ error: "Compte introuvable ou désactivé" });
    }

    req.user = user;
    next();
  } catch {
    return res.status(401).json({ error: "Token invalide ou expiré" });
  }
}

export function authorize(moduleOrModules, action = "view") {
  const modules = Array.isArray(moduleOrModules) ? moduleOrModules : [moduleOrModules];
  return (req, res, next) => {
    const roles = req.user.roles.map((ur) => ur.role);

    const isAdmin = roles.some((role) => role.isAdmin);
    if (isAdmin) return next();

    const hasAccess = roles.some((role) =>
      role.permissions.some(
        (perm) =>
          modules.includes(perm.module) &&
          (action === "view" ? perm.canView : perm.canEdit)
      )
    );

    if (!hasAccess) {
      return res.status(403).json({ error: "Accès refusé à cette rubrique" });
    }
    next();
  };
}
