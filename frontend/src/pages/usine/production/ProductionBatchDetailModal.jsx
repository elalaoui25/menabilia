import { STAGE_LABELS } from "./productionStages";

const STATUS_LABELS = {
  EN_COURS: "En cours",
  TERMINE: "Terminé",
  LIBERE: "Libéré",
  REFUSE: "Refusé",
};

const SECTION_TITLES = {
  verif_fabrication: "Vérification avant démarrage fabrication",
  controle_melange: "Contrôle en cours de fabrication (mélange)",
  verif_conditionnement: "Vérification avant démarrage conditionnement",
  controle_conditionnement: "Contrôle en cours de conditionnement",
  controle_final: "Tests de contrôle final",
};

function conformLabel(isConform) {
  if (isConform === true) return "Conforme";
  if (isConform === false) return "Non conforme";
  return "—";
}

function ChecklistSection({ title, items }) {
  if (!items || items.length === 0) return null;
  return (
    <div className="table-scroll">
      <h4>{title}</h4>
      <table className="table">
        <thead>
          <tr>
            <th>Item</th>
            <th>Critère</th>
            <th>Résultat</th>
            <th>Conformité</th>
          </tr>
        </thead>
        <tbody>
          {items.map((c) => (
            <tr key={c.id}>
              <td>{c.label}</td>
              <td>{c.criterion || "—"}</td>
              <td>{c.result || "—"}</td>
              <td>{conformLabel(c.isConform)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function ProductionBatchDetailModal({ batch, onClose }) {
  const bySection = (section) => (batch.checkItems ?? []).filter((c) => c.section === section);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Lot {batch.lotNumber}</h2>
          <button className="modal-close" onClick={onClose} aria-label="Fermer">×</button>
        </div>

        <div className="detail-grid">
          <div><span className="detail-label">Fiche N°</span>{batch.sheetNumber}</div>
          <div><span className="detail-label">Produit</span>{batch.productName}</div>
          <div><span className="detail-label">Date début</span>{new Date(batch.startDate).toLocaleDateString("fr-FR")}</div>
          <div><span className="detail-label">Péremption</span>{batch.expiryDate ? new Date(batch.expiryDate).toLocaleDateString("fr-FR") : "—"}</div>
          <div><span className="detail-label">Qté prévue (kg)</span>{batch.plannedQuantity ?? "—"}</div>
          <div><span className="detail-label">Nombre produit (U)</span>{batch.unitsCount ?? "—"}</div>
          <div><span className="detail-label">Statut</span>{STATUS_LABELS[batch.status] ?? batch.status}</div>
          {batch.status === "EN_COURS" && (
            <div><span className="detail-label">Étape actuelle</span>{STAGE_LABELS[batch.stage] ?? batch.stage}</div>
          )}
          <div><span className="detail-label">Lancé par</span>{batch.createdBy ? `${batch.createdBy.firstName} ${batch.createdBy.lastName}` : "—"}</div>
        </div>

        <div className="status-history">
          <h3>Pesée — Matières premières / AC utilisées</h3>
          {batch.materials.length === 0 ? (
            <p>Aucune matière consommée pour ce lot.</p>
          ) : (
            <div className="table-scroll">
              <table className="table">
                <thead>
                  <tr>
                    <th>Produit</th>
                    <th>Lot</th>
                    <th>Quantité</th>
                    <th>Péremption</th>
                  </tr>
                </thead>
                <tbody>
                  {batch.materials.map((m) => (
                    <tr key={m.id}>
                      <td>{m.productName}</td>
                      <td>{m.lotNumber || "—"}</td>
                      <td>{m.quantity} {m.unit}</td>
                      <td>{m.expiryDate ? new Date(m.expiryDate).toLocaleDateString("fr-FR") : "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {batch.peseeEquipment && (
            <p><span className="detail-label">Équipements pour pesée</span>{batch.peseeEquipment}</p>
          )}
          <ChecklistSection title={SECTION_TITLES.verif_fabrication} items={bySection("verif_fabrication")} />
        </div>

        {(batch.melangeEquipment || batch.melangeNotes || bySection("controle_melange").length > 0) && (
          <div className="status-history">
            <h3>Mélange</h3>
            {batch.melangeEquipment && <p><span className="detail-label">Équipements</span>{batch.melangeEquipment}</p>}
            {batch.melangeNotes && <p><span className="detail-label">Notes</span>{batch.melangeNotes}</p>}
            <ChecklistSection title={SECTION_TITLES.controle_melange} items={bySection("controle_melange")} />
          </div>
        )}

        {(batch.conditionnementEquipment || batch.conditionnementNotes || batch.packaging || bySection("verif_conditionnement").length > 0) && (
          <div className="status-history">
            <h3>Conditionnement</h3>
            {batch.packaging && <p><span className="detail-label">Contenance (emballage)</span>{batch.packaging}</p>}
            {batch.conditionnementEquipment && <p><span className="detail-label">Équipements</span>{batch.conditionnementEquipment}</p>}
            {batch.conditionnementNotes && <p><span className="detail-label">Notes</span>{batch.conditionnementNotes}</p>}
            <ChecklistSection title={SECTION_TITLES.verif_conditionnement} items={bySection("verif_conditionnement")} />
            <ChecklistSection title={SECTION_TITLES.controle_conditionnement} items={bySection("controle_conditionnement")} />
            {(batch.fillingFilledCount != null || batch.fillingLabeledCount != null) && (
              <div className="detail-grid">
                <div><span className="detail-label">Nombre remplis</span>{batch.fillingFilledCount ?? "—"}</div>
                <div><span className="detail-label">Nombre reste</span>{batch.fillingFilledRemaining ?? "—"}</div>
                <div><span className="detail-label">Nombre étiqueté</span>{batch.fillingLabeledCount ?? "—"}</div>
                <div><span className="detail-label">Nombre reste (étiquetage)</span>{batch.fillingLabeledRemaining ?? "—"}</div>
              </div>
            )}
          </div>
        )}

        {(bySection("controle_final").length > 0 || batch.controlDate) && (
          <div className="status-history">
            <h3>Contrôle final</h3>
            <div className="detail-grid">
              <div><span className="detail-label">Nombre à contrôler</span>{batch.controlSampleSize || "—"}</div>
              <div><span className="detail-label">Date de contrôle</span>{batch.controlDate ? new Date(batch.controlDate).toLocaleDateString("fr-FR") : "—"}</div>
            </div>
            <ChecklistSection title={SECTION_TITLES.controle_final} items={bySection("controle_final")} />
            <div className="detail-grid">
              <div><span className="detail-label">Décision RQ</span>{STATUS_LABELS[batch.status] ?? batch.status}</div>
              {batch.fncNumber && <div><span className="detail-label">N° FNC</span>{batch.fncNumber}</div>}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
