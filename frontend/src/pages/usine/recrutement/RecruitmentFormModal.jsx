import { useState } from "react";
import { apiRequest } from "../../../api/client";
import { useAuth } from "../../../context/AuthContext";
import { REQUEST_TYPE_LABELS } from "./recruitmentLabels";
import { EMPLOYEE_CATEGORY_LABELS, EMPLOYEE_CATEGORY_OPTIONS } from "../personnel/personnelLabels";

const today = () => new Date().toISOString().slice(0, 10);

export function RecruitmentFormModal({ onClose, onCreated, defaultDepartment = "USINE" }) {
  const { token, user } = useAuth();
  const [requestDate, setRequestDate] = useState(today());
  const [requestedByName, setRequestedByName] = useState(user ? `${user.firstName} ${user.lastName}` : "");
  const [sources, setSources] = useState("");
  const [department, setDepartment] = useState(defaultDepartment);
  const [jobTitle, setJobTitle] = useState("");
  const [mission, setMission] = useState("");
  const [trainingLevel, setTrainingLevel] = useState("");
  const [experienceRequired, setExperienceRequired] = useState("");
  const [productionHeadcount, setProductionHeadcount] = useState("");
  const [requestType, setRequestType] = useState("REMPLACEMENT");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await apiRequest("/recruitment", {
        method: "POST",
        token,
        body: {
          requestDate,
          requestedByName: requestedByName.trim(),
          sources: sources.trim() || undefined,
          department,
          jobTitle: jobTitle.trim(),
          mission: mission.trim() || undefined,
          trainingLevel: trainingLevel.trim() || undefined,
          experienceRequired: experienceRequired.trim() || undefined,
          productionHeadcount: productionHeadcount.trim() || undefined,
          requestType,
        },
      });
      onCreated();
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
          <h2>Demande de recrutement</h2>
          <button className="modal-close" onClick={onClose} aria-label="Fermer">×</button>
        </div>

        <form onSubmit={handleSubmit} className="stacked-form">
          <div className="field-row">
            <label>
              Date
              <input type="date" value={requestDate} onChange={(e) => setRequestDate(e.target.value)} required />
            </label>
            <label>
              Nom &amp; prénom du demandeur
              <input value={requestedByName} onChange={(e) => setRequestedByName(e.target.value)} required />
            </label>
          </div>

          <div className="field-row">
            <label>
              Sources de recrutement
              <input value={sources} onChange={(e) => setSources(e.target.value)} placeholder="ex. ANAPEC, cooptation, candidature spontanée…" />
            </label>
            <label>
              Département / service concerné
              <select value={department} onChange={(e) => setDepartment(e.target.value)}>
                {EMPLOYEE_CATEGORY_OPTIONS.map((c) => (
                  <option key={c} value={c}>{EMPLOYEE_CATEGORY_LABELS[c]}</option>
                ))}
              </select>
            </label>
          </div>

          <label>
            Intitulé du poste
            <input value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} required />
          </label>

          <label>
            Mission
            <textarea rows={3} value={mission} onChange={(e) => setMission(e.target.value)} />
          </label>

          <div className="field-row">
            <label>
              Niveau de formation proposé
              <input value={trainingLevel} onChange={(e) => setTrainingLevel(e.target.value)} />
            </label>
            <label>
              Expérience proposée pour le poste
              <input value={experienceRequired} onChange={(e) => setExperienceRequired(e.target.value)} />
            </label>
          </div>

          <label>
            Pour service production — effectif à déterminer poste
            <input value={productionHeadcount} onChange={(e) => setProductionHeadcount(e.target.value)} />
          </label>

          <label>
            Nature de la demande
            <select value={requestType} onChange={(e) => setRequestType(e.target.value)}>
              {Object.entries(REQUEST_TYPE_LABELS).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </label>

          {error && <p className="error-text">{error}</p>}
          <button className="btn-primary" type="submit" disabled={submitting}>
            {submitting ? "Enregistrement…" : "Soumettre la demande"}
          </button>
        </form>
      </div>
    </div>
  );
}
