import { useState } from "react";
import { EtalonnageFolder } from "./EtalonnageFolder";
import { MaterielFolder } from "./MaterielFolder";
import { NettoyageFolder } from "./NettoyageFolder";

const SUB_FOLDERS = [
  { key: "etalonnage", label: "Étalonnage" },
  { key: "materiel", label: "Matériel" },
  { key: "nettoyage", label: "Nettoyage" },
];

export function EquipementsChapterFolder({ canEdit }) {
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

      {subFolder === "etalonnage" && <EtalonnageFolder canEdit={canEdit} />}
      {subFolder === "materiel" && <MaterielFolder canEdit={canEdit} />}
      {subFolder === "nettoyage" && <NettoyageFolder canEdit={canEdit} />}
    </div>
  );
}
