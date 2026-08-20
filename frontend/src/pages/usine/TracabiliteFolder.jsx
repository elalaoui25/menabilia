import { useState } from "react";
import { TracabilitePanel } from "./tracabilite/TracabilitePanel";
import { ReclamationsPanel } from "./tracabilite/ReclamationsPanel";
import { RappelsPanel } from "./tracabilite/RappelsPanel";

const SUB_FOLDERS = [
  { key: "tracabilite", label: "Traçabilité" },
  { key: "reclamations", label: "Réclamations" },
  { key: "rappels", label: "Rappels" },
];

export function TracabiliteFolder({ canEdit }) {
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

      {subFolder === "tracabilite" && <TracabilitePanel />}
      {subFolder === "reclamations" && <ReclamationsPanel canEdit={canEdit} />}
      {subFolder === "rappels" && <RappelsPanel canEdit={canEdit} />}
    </div>
  );
}
