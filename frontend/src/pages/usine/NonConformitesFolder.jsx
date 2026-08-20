import { useState } from "react";
import { NonConformitesPanel } from "./nonconformites/NonConformitesPanel";
import { DeviationsPanel } from "./nonconformites/DeviationsPanel";

const SUB_FOLDERS = [
  { key: "nc", label: "Non-conformités" },
  { key: "deviations", label: "Déviations" },
];

export function NonConformitesFolder({ canEdit }) {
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

      {subFolder === "nc" && <NonConformitesPanel canEdit={canEdit} />}
      {subFolder === "deviations" && <DeviationsPanel canEdit={canEdit} />}
    </div>
  );
}
