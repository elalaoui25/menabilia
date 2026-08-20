import { useState } from "react";
import { RecrutementPanel } from "./recrutement/RecrutementPanel";
import { PersonnelPanel } from "./personnel/PersonnelPanel";
import { LeavePanel } from "./personnel/LeavePanel";
import { FormationFolder } from "./FormationFolder";

const SUB_FOLDERS = [
  { key: "recrutement", label: "Recrutement" },
  { key: "personnel", label: "Personnel" },
  { key: "conges", label: "Congés & absences" },
  { key: "formation", label: "Formation" },
];

export function PersonnelChapterFolder({ canEdit }) {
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

      {subFolder === "recrutement" && <RecrutementPanel canEdit={canEdit} />}
      {subFolder === "personnel" && <PersonnelPanel canEdit={canEdit} />}
      {subFolder === "conges" && <LeavePanel canEdit={canEdit} />}
      {subFolder === "formation" && <FormationFolder canEdit={canEdit} />}
    </div>
  );
}
