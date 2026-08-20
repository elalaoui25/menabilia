import { useState } from "react";
import { EquipementsPanel } from "./equipements/EquipementsPanel";
import { MaintenanceEnCoursPanel } from "./equipements/MaintenanceEnCoursPanel";

const SUB_FOLDERS = [
  { key: "equipements", label: "Liste du matériel" },
  { key: "maintenance", label: "Maintenance en cours" },
];

export function MaterielFolder({ canEdit }) {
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

      {subFolder === "equipements" && <EquipementsPanel canEdit={canEdit} />}
      {subFolder === "maintenance" && <MaintenanceEnCoursPanel canEdit={canEdit} />}
    </div>
  );
}
