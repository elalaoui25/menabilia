import { useState } from "react";
import { DocumentsPanel } from "./documentation/DocumentsPanel";
import { AuditsPanel } from "./documentation/AuditsPanel";
import { ChangesPanel } from "./documentation/ChangesPanel";

const SUB_FOLDERS = [
  { key: "documents", label: "Documents" },
  { key: "audits", label: "Audits internes" },
  { key: "changes", label: "Modifications" },
];

export function DocumentationFolder({ canEdit }) {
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

      {subFolder === "documents" && <DocumentsPanel canEdit={canEdit} />}
      {subFolder === "audits" && <AuditsPanel canEdit={canEdit} />}
      {subFolder === "changes" && <ChangesPanel canEdit={canEdit} />}
    </div>
  );
}
