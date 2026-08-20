import { useState } from "react";
import { TrainingModulesPanel } from "./formation/TrainingModulesPanel";
import { PlanAnnuelPanel } from "./formation/PlanAnnuelPanel";
import { EvaluationsPanel } from "./formation/EvaluationsPanel";

const SUB_FOLDERS = [
  { key: "modules", label: "Modules de formation" },
  { key: "plan", label: "Plan annuel" },
  { key: "evaluations", label: "Évaluations" },
];

export function FormationFolder({ canEdit }) {
  const [subFolder, setSubFolder] = useState(SUB_FOLDERS[0].key);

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
          </button>
        ))}
      </div>

      {subFolder === "modules" && <TrainingModulesPanel canEdit={canEdit} />}
      {subFolder === "plan" && <PlanAnnuelPanel canEdit={canEdit} />}
      {subFolder === "evaluations" && <EvaluationsPanel canEdit={canEdit} />}
    </div>
  );
}
