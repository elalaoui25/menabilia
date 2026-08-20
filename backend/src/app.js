import express from "express";
import cors from "cors";
import multer from "multer";
import { authRouter } from "./routes/auth.routes.js";
import { usersRouter } from "./routes/users.routes.js";
import { rolesRouter } from "./routes/roles.routes.js";
import { materialReceiptsRouter } from "./routes/materialReceipts.routes.js";
import { stockRouter } from "./routes/stock.routes.js";
import { productionRouter } from "./routes/production.routes.js";
import { pfStockRouter } from "./routes/pfStock.routes.js";
import { devicesRouter } from "./routes/devices.routes.js";
import { equipmentRouter } from "./routes/equipment.routes.js";
import { cleaningRouter } from "./routes/cleaning.routes.js";
import { nonConformitiesRouter } from "./routes/nonConformities.routes.js";
import { labRouter } from "./routes/lab.routes.js";
import { personnelRouter } from "./routes/personnel.routes.js";
import { documentationRouter } from "./routes/documentation.routes.js";
import { formationRouter } from "./routes/formation.routes.js";
import { deviationsRouter } from "./routes/deviations.routes.js";
import { reclamationsRouter } from "./routes/reclamations.routes.js";
import { changesRouter } from "./routes/changes.routes.js";
import { locauxRouter } from "./routes/locaux.routes.js";
import { samplingRouter } from "./routes/sampling.routes.js";
import { recruitmentRouter } from "./routes/recruitment.routes.js";
import { leaveRouter } from "./routes/leave.routes.js";
import { UPLOADS_DIR } from "./middleware/upload.js";

export const app = express();

app.use(cors({ origin: process.env.CORS_ORIGIN || "http://localhost:5173" }));
app.use(express.json());
app.use("/uploads", express.static(UPLOADS_DIR));

app.get("/health", (req, res) => res.json({ status: "ok" }));

app.use("/api/auth", authRouter);
app.use("/api/users", usersRouter);
app.use("/api/roles", rolesRouter);
app.use("/api/material-receipts", materialReceiptsRouter);
app.use("/api/stock", stockRouter);
app.use("/api/production", productionRouter);
app.use("/api/pf-stock", pfStockRouter);
app.use("/api/devices", devicesRouter);
app.use("/api/equipment", equipmentRouter);
app.use("/api/cleaning", cleaningRouter);
app.use("/api/non-conformities", nonConformitiesRouter);
app.use("/api/lab", labRouter);
app.use("/api/personnel", personnelRouter);
app.use("/api/documentation", documentationRouter);
app.use("/api/formation", formationRouter);
app.use("/api/deviations", deviationsRouter);
app.use("/api/reclamations", reclamationsRouter);
app.use("/api/changes", changesRouter);
app.use("/api/locaux", locauxRouter);
app.use("/api/sampling", samplingRouter);
app.use("/api/recruitment", recruitmentRouter);
app.use("/api/leave", leaveRouter);

app.use((req, res) => res.status(404).json({ error: "Route introuvable" }));

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    const message = err.code === "LIMIT_FILE_SIZE" ? "Fichier trop volumineux (10 Mo maximum)" : err.message;
    return res.status(400).json({ error: message });
  }
  if (err?.message?.includes("Type de fichier non autorisé")) {
    return res.status(400).json({ error: err.message });
  }
  console.error(err);
  res.status(500).json({ error: "Erreur serveur" });
});
