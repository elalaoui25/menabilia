import { useState } from "react";
import { AppareilsPanel } from "./etalonnage/AppareilsPanel";
import { AlertesPanel } from "./etalonnage/AlertesPanel";

const SUB_FOLDERS = [
  { key: "appareils", label: "Appareils" },
  { key: "alertes", label: "Alertes" },
];

export function EtalonnageFolder({ canEdit }) {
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

      {subFolder === "appareils" && <AppareilsPanel canEdit={canEdit} />}
      {subFolder === "alertes" && <AlertesPanel canEdit={canEdit} />}
    </div>
  );
}
