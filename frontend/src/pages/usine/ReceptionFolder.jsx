import { useState } from "react";
import { ReceptionMPPanel } from "./ReceptionMPPanel";
import { ArchiveReceptionPanel } from "./ArchiveReceptionPanel";
import { MPPanel } from "./MPPanel";

const SUB_FOLDERS = [
  { key: "reception-mp", label: "Réception MP" },
  { key: "archive-reception", label: "Archive réception" },
  { key: "mp", label: "MP" },
];

export function ReceptionFolder({ canEdit }) {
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

      {subFolder === "reception-mp" && <ReceptionMPPanel canEdit={canEdit} />}
      {subFolder === "archive-reception" && <ArchiveReceptionPanel canEdit={canEdit} />}
      {subFolder === "mp" && <MPPanel canEdit={canEdit} />}
    </div>
  );
}
