import { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { canEditModule } from "../../modules";
import { LocauxFolder } from "./LocauxFolder";
import { EquipementsChapterFolder } from "./EquipementsChapterFolder";
import { MatierePremiereChapterFolder } from "./MatierePremiereChapterFolder";
import { ProductionFolder } from "./ProductionFolder";
import { StockagePFFolder } from "./StockagePFFolder";
import { LaboratoireFolder } from "./LaboratoireFolder";
import { NonConformitesFolder } from "./NonConformitesFolder";
import { TracabiliteFolder } from "./TracabiliteFolder";
import { DocumentationFolder } from "./DocumentationFolder";
import { RecrutementPanel } from "./recrutement/RecrutementPanel";
import { LeavePanel } from "./personnel/LeavePanel";

// Ordre et regroupement calqués sur les chapitres de l'ISO 22716 (3 à 17).
// Le chapitre 3 Personnel vit désormais dans son propre bouton "Gestion du
// personnel" (barre principale), plus au même niveau que les autres modules.
// Les chapitres sans contenu applicatif (11 Déchets, 12 Sous-traitance)
// n'ont pas de bouton : rien à afficher.
const FOLDERS = [
  { key: "recrutement", label: "Demande de recrutement", hint: "ch. 3" },
  { key: "conges", label: "Demande d'absence / congé", hint: "ch. 3" },
  { key: "locaux", label: "Locaux", hint: "ch. 4" },
  { key: "equipements", label: "Équipements", hint: "ch. 5" },
  { key: "matieres-premieres", label: "Matières premières", hint: "ch. 6" },
  { key: "production", label: "Production", hint: "ch. 7" },
  { key: "produits-finis", label: "Produits finis", hint: "ch. 8" },
  { key: "laboratoire", label: "Laboratoire", hint: "ch. 9" },
  { key: "non-conformites", label: "Non-conformités & déviations", hint: "ch. 10, 13" },
  { key: "tracabilite", label: "Traçabilité, réclamations & rappels", hint: "ch. 14" },
  { key: "documentation", label: "Documentation, audits & modifications", hint: "ch. 15–17" },
];

export function UsinePage() {
  const { user } = useAuth();
  const [folder, setFolder] = useState(null);
  const canEdit = canEditModule(user, "USINE");

  return (
    <div>
      <div className="tabs">
        {FOLDERS.map((f) => (
          <button
            key={f.key}
            className={`tab${folder === f.key ? " active" : ""}`}
            onClick={() => setFolder(folder === f.key ? null : f.key)}
            title={`ISO 22716 — ${f.hint}`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {folder === "recrutement" && (
        <RecrutementPanel
          canEdit={canEdit}
          filterDepartment="USINE"
          title="Demande de recrutement — Usine"
          description="Exprimez un besoin de recrutement pour l'usine. La demande est transmise pour visa (RH puis Direction Générale) et traitée dans Gestion du personnel."
        />
      )}
      {folder === "conges" && (
        <LeavePanel
          canEdit={canEdit}
          filterEmployeeCategory="USINE"
          title="Congés & absences — Usine"
          description="Déposez une demande de congé ou une absence pour un employé de l'usine. Traitement et validation dans Gestion du personnel."
        />
      )}
      {folder === "locaux" && <LocauxFolder canEdit={canEdit} />}
      {folder === "equipements" && <EquipementsChapterFolder canEdit={canEdit} />}
      {folder === "matieres-premieres" && <MatierePremiereChapterFolder canEdit={canEdit} />}
      {folder === "production" && <ProductionFolder canEdit={canEdit} />}
      {folder === "produits-finis" && <StockagePFFolder canEdit={canEdit} />}
      {folder === "laboratoire" && <LaboratoireFolder canEdit={canEdit} />}
      {folder === "non-conformites" && <NonConformitesFolder canEdit={canEdit} />}
      {folder === "tracabilite" && <TracabiliteFolder canEdit={canEdit} />}
      {folder === "documentation" && <DocumentationFolder canEdit={canEdit} />}
    </div>
  );
}
