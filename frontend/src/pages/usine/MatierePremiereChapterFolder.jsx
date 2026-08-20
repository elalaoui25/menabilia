import { useState } from "react";
import { ReceptionFolder } from "./ReceptionFolder";
import { StockageFolder } from "./StockageFolder";
import { EchantillonnagePanel } from "./echantillonnage/EchantillonnagePanel";

const SUB_FOLDERS = [
  { key: "reception", label: "Réception" },
  { key: "stockage", label: "Stockage" },
  { key: "echantillonnage", label: "Échantillonnage" },
];

export function MatierePremiereChapterFolder({ canEdit }) {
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

      {subFolder === "reception" && <ReceptionFolder canEdit={canEdit} />}
      {subFolder === "stockage" && <StockageFolder canEdit={canEdit} />}
      {subFolder === "echantillonnage" && <EchantillonnagePanel />}
    </div>
  );
}
