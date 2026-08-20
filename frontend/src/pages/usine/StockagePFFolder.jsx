import { useState } from "react";
import { EntreesPFPanel } from "./pfstock/EntreesPFPanel";
import { PrelevementsPFPanel } from "./pfstock/PrelevementsPFPanel";
import { StockReelPFPanel } from "./pfstock/StockReelPFPanel";

const SUB_FOLDERS = [
  { key: "entrees", label: "Entrées stock" },
  { key: "prelevements", label: "Prélèvements" },
  { key: "stock-reel", label: "Stock réel" },
];

export function StockagePFFolder({ canEdit }) {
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

      {subFolder === "entrees" && <EntreesPFPanel canEdit={canEdit} />}
      {subFolder === "prelevements" && <PrelevementsPFPanel canEdit={canEdit} />}
      {subFolder === "stock-reel" && <StockReelPFPanel />}
    </div>
  );
}
