import { useState } from "react";
import { EntreesStockPanel } from "./stock/EntreesStockPanel";
import { PrelevementsPanel } from "./stock/PrelevementsPanel";
import { StockReelPanel } from "./stock/StockReelPanel";

const SUB_FOLDERS = [
  { key: "entrees", label: "Entrées stock" },
  { key: "prelevements", label: "Prélèvements" },
  { key: "stock-reel", label: "Stock réel" },
];

export function StockageFolder({ canEdit }) {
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

      {subFolder === "entrees" && <EntreesStockPanel canEdit={canEdit} />}
      {subFolder === "prelevements" && <PrelevementsPanel canEdit={canEdit} />}
      {subFolder === "stock-reel" && <StockReelPanel />}
    </div>
  );
}
