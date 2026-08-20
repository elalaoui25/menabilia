import { useState } from "react";
import { apiRequest } from "../../../api/client";
import { useAuth } from "../../../context/AuthContext";
import {
  VERIF_DEMARRAGE_ITEMS,
  CONTROLE_MELANGE_ITEMS,
  CONTROLE_CONDITIONNEMENT_ITEMS,
  CONTROLE_FINAL_ITEMS,
} from "./productionChecklists";
import { STAGE_ORDER, STAGE_LABELS } from "./productionStages";

const STAGE_META = {
  PESEE: { title: "Pesée — vérification avant démarrage fabrication", endpoint: "complete-pesee" },
  MELANGE: { title: "Mélange — contrôle en cours de fabrication", endpoint: "complete-melange" },
  CONDITIONNEMENT: { title: "Conditionnement", endpoint: "complete-conditionnement" },
  CONTROLE_FINAL: { title: "Contrôle final", endpoint: "complete-controle-final" },
};

function AllConformButton({ onClick }) {
  return (
    <button type="button" className="btn-link btn-all-conform" onClick={onClick}>
      Tout déclarer conforme
    </button>
  );
}

function ConformSelect({ value, onChange }) {
  return (
    <select value={value === null ? "" : value ? "C" : "NC"} onChange={(e) => {
      const v = e.target.value;
      onChange(v === "" ? null : v === "C");
    }}>
      <option value="">N/A</option>
      <option value="C">Conforme</option>
      <option value="NC">Non conforme</option>
    </select>
  );
}

export function ProductionStageModal({ batch, onClose, onCompleted, onBack }) {
  const { token } = useAuth();
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [goingBack, setGoingBack] = useState(false);

  const [equipment, setEquipment] = useState(() => {
    if (batch.stage === "PESEE") return batch.peseeEquipment || "";
    if (batch.stage === "MELANGE") return batch.melangeEquipment || "";
    if (batch.stage === "CONDITIONNEMENT") return batch.conditionnementEquipment || "";
    return "";
  });
  const [notes, setNotes] = useState(() => {
    if (batch.stage === "MELANGE") return batch.melangeNotes || "";
    if (batch.stage === "CONDITIONNEMENT") return batch.conditionnementNotes || "";
    return "";
  });

  const [verifItems, setVerifItems] = useState(
    VERIF_DEMARRAGE_ITEMS.map((label) => ({ label, isConform: null }))
  );
  const [melangeItems, setMelangeItems] = useState(
    CONTROLE_MELANGE_ITEMS.map((i) => ({ ...i, result: "", isConform: null }))
  );
  const [conditionnementItems, setConditionnementItems] = useState(
    CONTROLE_CONDITIONNEMENT_ITEMS.map((i) => ({ ...i, isConform: null }))
  );
  const [finalItems, setFinalItems] = useState(
    CONTROLE_FINAL_ITEMS.map((i) => ({ ...i, result: "" }))
  );

  const [packaging, setPackaging] = useState(batch.packaging || "");
  const [fillingFilledCount, setFillingFilledCount] = useState(batch.fillingFilledCount ?? "");
  const [fillingFilledRemaining, setFillingFilledRemaining] = useState(batch.fillingFilledRemaining ?? "");
  const [fillingLabeledCount, setFillingLabeledCount] = useState(batch.fillingLabeledCount ?? "");
  const [fillingLabeledRemaining, setFillingLabeledRemaining] = useState(batch.fillingLabeledRemaining ?? "");

  const [sampleSize, setSampleSize] = useState("");
  const [controlDate, setControlDate] = useState(new Date().toISOString().slice(0, 10));
  const [decision, setDecision] = useState("CONFORME");
  const [fncNumber, setFncNumber] = useState("");

  const meta = STAGE_META[batch.stage];
  const canGoBack = STAGE_ORDER.indexOf(batch.stage) > 0;

  async function handleBack() {
    setError("");
    setGoingBack(true);
    try {
      const { batch: updated } = await apiRequest(`/production/${batch.id}/back-stage`, {
        method: "PATCH",
        token,
      });
      onBack(updated);
    } catch (err) {
      setError(err.message);
    } finally {
      setGoingBack(false);
    }
  }

  function markAllVerifConform() {
    setVerifItems((items) => items.map((it) => ({ ...it, isConform: true })));
  }
  function markAllConditionnementConform() {
    setConditionnementItems((items) => items.map((it) => ({ ...it, isConform: true })));
  }
  function markAllMelangeConform() {
    setMelangeItems((items) => items.map((it) => ({ ...it, isConform: true, result: it.result || "Conforme" })));
  }
  function markAllFinalConform() {
    setFinalItems((items) => items.map((it) => ({ ...it, result: "Conforme" })));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    let body;
    if (batch.stage === "PESEE") {
      body = {
        equipment,
        checks: verifItems.map((i) => ({ section: "verif_fabrication", label: i.label, isConform: i.isConform ?? undefined })),
      };
    } else if (batch.stage === "MELANGE") {
      body = {
        equipment,
        notes,
        checks: melangeItems.map((i) => ({ section: "controle_melange", label: i.label, criterion: i.criterion, result: i.result || undefined, isConform: i.isConform ?? undefined })),
      };
    } else if (batch.stage === "CONDITIONNEMENT") {
      body = {
        equipment,
        notes,
        packaging: packaging || undefined,
        checks: [
          ...verifItems.map((i) => ({ section: "verif_conditionnement", label: i.label, isConform: i.isConform ?? undefined })),
          ...conditionnementItems.map((i) => ({ section: "controle_conditionnement", label: i.label, criterion: i.criterion, isConform: i.isConform ?? undefined })),
        ],
        ...(fillingFilledCount && { fillingFilledCount: Number(fillingFilledCount) }),
        ...(fillingFilledRemaining && { fillingFilledRemaining: Number(fillingFilledRemaining) }),
        ...(fillingLabeledCount && { fillingLabeledCount: Number(fillingLabeledCount) }),
        ...(fillingLabeledRemaining && { fillingLabeledRemaining: Number(fillingLabeledRemaining) }),
      };
    } else if (batch.stage === "CONTROLE_FINAL") {
      if (decision === "NON_CONFORME" && !fncNumber.trim()) {
        setError("Le N° de FNC est requis en cas de non-conformité.");
        return;
      }
      body = {
        sampleSize: sampleSize || undefined,
        controlDate: controlDate || undefined,
        checks: finalItems.map((i) => ({ section: "controle_final", label: i.label, criterion: i.criterion, result: i.result || undefined })),
        decision,
        fncNumber: fncNumber || undefined,
      };
    }

    setSubmitting(true);
    try {
      await apiRequest(`/production/${batch.id}/${meta.endpoint}`, { method: "PATCH", token, body });
      onCompleted();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{meta.title}</h2>
          <button className="modal-close" onClick={onClose} aria-label="Fermer">×</button>
        </div>
        <p className="detail-muted">Lot {batch.lotNumber} — {batch.productName}</p>

        {canGoBack && (
          <button
            type="button"
            className="btn-link btn-back-stage"
            onClick={handleBack}
            disabled={goingBack || submitting}
          >
            ← {goingBack ? "Retour…" : `Revenir à l'étape précédente (${STAGE_LABELS[STAGE_ORDER[STAGE_ORDER.indexOf(batch.stage) - 1]]})`}
          </button>
        )}

        <form onSubmit={handleSubmit} className="stacked-form">
          {(batch.stage === "MELANGE" || batch.stage === "CONDITIONNEMENT") && (
            <label>
              Équipements
              <input value={equipment} onChange={(e) => setEquipment(e.target.value)} />
            </label>
          )}
          {batch.stage === "PESEE" && (
            <label>
              Équipements pour pesée
              <input value={equipment} onChange={(e) => setEquipment(e.target.value)} />
            </label>
          )}

          {batch.stage === "PESEE" && (
            <fieldset>
              <legend>Vérification avant démarrage fabrication</legend>
              <AllConformButton onClick={markAllVerifConform} />
              {verifItems.map((item, idx) => (
                <div key={item.label} className="checklist-row">
                  <span>{item.label}</span>
                  <ConformSelect
                    value={item.isConform}
                    onChange={(v) => setVerifItems((items) => items.map((it, i) => (i === idx ? { ...it, isConform: v } : it)))}
                  />
                </div>
              ))}
            </fieldset>
          )}

          {batch.stage === "MELANGE" && (
            <>
              <label>
                Notes
                <textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
              </label>
              <fieldset>
                <legend>Contrôle en cours de fabrication</legend>
                <AllConformButton onClick={markAllMelangeConform} />
                {melangeItems.map((item, idx) => (
                  <div key={item.label} className="checklist-row">
                    <span>{item.label} <span className="detail-muted">({item.criterion})</span></span>
                    <input
                      placeholder="Résultat"
                      value={item.result}
                      onChange={(e) => setMelangeItems((items) => items.map((it, i) => (i === idx ? { ...it, result: e.target.value } : it)))}
                    />
                  </div>
                ))}
              </fieldset>
            </>
          )}

          {batch.stage === "CONDITIONNEMENT" && (
            <>
              <label>
                Contenance (emballage)
                <input
                  placeholder="ex: 50 ml, 100 g…"
                  value={packaging}
                  onChange={(e) => setPackaging(e.target.value)}
                />
              </label>
              <label>
                Notes
                <textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
              </label>
              <fieldset>
                <legend>Vérification avant démarrage conditionnement</legend>
                <AllConformButton onClick={markAllVerifConform} />
                {verifItems.map((item, idx) => (
                  <div key={item.label} className="checklist-row">
                    <span>{item.label}</span>
                    <ConformSelect
                      value={item.isConform}
                      onChange={(v) => setVerifItems((items) => items.map((it, i) => (i === idx ? { ...it, isConform: v } : it)))}
                    />
                  </div>
                ))}
              </fieldset>
              <fieldset>
                <legend>Contrôle en cours de conditionnement</legend>
                <AllConformButton onClick={markAllConditionnementConform} />
                {conditionnementItems.map((item, idx) => (
                  <div key={item.label} className="checklist-row">
                    <span>{item.label} <span className="detail-muted">({item.criterion})</span></span>
                    <ConformSelect
                      value={item.isConform}
                      onChange={(v) => setConditionnementItems((items) => items.map((it, i) => (i === idx ? { ...it, isConform: v } : it)))}
                    />
                  </div>
                ))}
              </fieldset>
              <fieldset>
                <legend>Suivi de remplissage</legend>
                <div className="field-row">
                  <label>
                    Nombre remplis
                    <input type="number" min="0" value={fillingFilledCount} onChange={(e) => setFillingFilledCount(e.target.value)} />
                  </label>
                  <label>
                    Nombre reste
                    <input type="number" min="0" value={fillingFilledRemaining} onChange={(e) => setFillingFilledRemaining(e.target.value)} />
                  </label>
                </div>
                <div className="field-row">
                  <label>
                    Nombre étiqueté
                    <input type="number" min="0" value={fillingLabeledCount} onChange={(e) => setFillingLabeledCount(e.target.value)} />
                  </label>
                  <label>
                    Nombre reste (étiquetage)
                    <input type="number" min="0" value={fillingLabeledRemaining} onChange={(e) => setFillingLabeledRemaining(e.target.value)} />
                  </label>
                </div>
              </fieldset>
            </>
          )}

          {batch.stage === "CONTROLE_FINAL" && (
            <>
              <div className="field-row">
                <label>
                  Nombre à contrôler
                  <input placeholder="ex: N/25 si N≤250" value={sampleSize} onChange={(e) => setSampleSize(e.target.value)} />
                </label>
                <label>
                  Date de contrôle
                  <input type="date" value={controlDate} onChange={(e) => setControlDate(e.target.value)} />
                </label>
              </div>
              <fieldset>
                <legend>Tests</legend>
                <AllConformButton onClick={markAllFinalConform} />
                {finalItems.map((item, idx) => (
                  <div key={item.label} className="checklist-row">
                    <span>{item.label} <span className="detail-muted">({item.criterion})</span></span>
                    <input
                      placeholder="Résultat"
                      value={item.result}
                      onChange={(e) => setFinalItems((items) => items.map((it, i) => (i === idx ? { ...it, result: e.target.value } : it)))}
                    />
                  </div>
                ))}
              </fieldset>
              <fieldset>
                <legend>Décision RQ</legend>
                <label className="checkbox-line">
                  <input
                    type="radio"
                    name="decision"
                    checked={decision === "CONFORME"}
                    onChange={() => setDecision("CONFORME")}
                  />
                  Conforme — libérer le lot
                </label>
                <label className="checkbox-line">
                  <input
                    type="radio"
                    name="decision"
                    checked={decision === "NON_CONFORME"}
                    onChange={() => setDecision("NON_CONFORME")}
                  />
                  Non conforme — refuser le lot
                </label>
                {decision === "NON_CONFORME" && (
                  <label>
                    N° de FNC
                    <input value={fncNumber} onChange={(e) => setFncNumber(e.target.value)} required />
                  </label>
                )}
              </fieldset>
            </>
          )}

          {error && <p className="error-text">{error}</p>}

          <button className="btn-primary" type="submit" disabled={submitting}>
            {submitting
              ? "Enregistrement…"
              : batch.stage === "CONTROLE_FINAL"
              ? "Valider la décision et clôturer"
              : "Valider et passer à l'étape suivante"}
          </button>
        </form>
      </div>
    </div>
  );
}
