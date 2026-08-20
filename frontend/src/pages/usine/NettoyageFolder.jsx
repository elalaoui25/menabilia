import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import { PlanDeNettoyagePanel } from "./nettoyage/PlanDeNettoyagePanel";
import { InterventionsPanel } from "./nettoyage/InterventionsPanel";
import { VerificationNettoyagePanel } from "./nettoyage/VerificationNettoyagePanel";
import { ArchiveNettoyagePanel } from "./nettoyage/ArchiveNettoyagePanel";

const SUB_FOLDERS = [
  { key: "plan", label: "Plan de nettoyage" },
  { key: "interventions", label: "Fiches d'intervention" },
  { key: "verification", label: "Vérification du nettoyage" },
  { key: "archive", label: "Archive" },
];

export function NettoyageFolder({ canEdit }) {
  const { token } = useAuth();
  const [subFolder, setSubFolder] = useState(SUB_FOLDERS[0].key);
  const [pendingCount, setPendingCount] = useState(0);

  const refreshPendingCount = useCallback(async () => {
    try {
      const data = await apiRequest("/cleaning/logs", { token });
      setPendingCount(data.logs.filter((l) => !l.verification).length);
    } catch {
      // silent — badge just won't update this cycle
    }
  }, [token]);

  useEffect(() => {
    refreshPendingCount();
  }, [refreshPendingCount]);

  return (
    <div>
      <div className="subtabs">
        {SUB_FOLDERS.map((f) => (
          <button
            key={f.key}
            className={`subtab${subFolder === f.key ? " active" : ""}`}
            onClick={() => setSubFolder(f.key)}
          >
            {f.label}
            {f.key === "verification" && pendingCount > 0 && (
              <span className="subtab-badge">{pendingCount}</span>
            )}
          </button>
        ))}
      </div>

      {subFolder === "plan" && <PlanDeNettoyagePanel canEdit={canEdit} />}
      {subFolder === "interventions" && (
        <InterventionsPanel canEdit={canEdit} onIntervened={refreshPendingCount} />
      )}
      {subFolder === "verification" && (
        <VerificationNettoyagePanel canEdit={canEdit} onVerified={refreshPendingCount} />
      )}
      {subFolder === "archive" && <ArchiveNettoyagePanel canEdit={canEdit} />}
    </div>
  );
}
