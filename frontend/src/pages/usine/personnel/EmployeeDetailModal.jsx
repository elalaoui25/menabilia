import { useEffect, useState } from "react";
import { apiRequest } from "../../../api/client";
import { useAuth } from "../../../context/AuthContext";
import {
  HEALTH_STATUS_LABELS,
  HEALTH_STATUS_BADGE,
  GMP_LEVEL_LABELS,
  GMP_LEVEL_BADGE,
  GMP_LEVEL_OPTIONS,
  EMPLOYEE_CATEGORY_LABELS,
  EMPLOYEE_CATEGORY_OPTIONS,
} from "./personnelLabels";

const today = () => new Date().toISOString().slice(0, 10);

export function EmployeeDetailModal({ employee, canEdit, onClose, onChanged }) {
  const { token } = useAuth();
  const isUsine = employee.category === "USINE";

  const [equipmentList, setEquipmentList] = useState([]);
  const [zonesList, setZonesList] = useState([]);
  const [habEquipmentId, setHabEquipmentId] = useState("");
  const [habLevel, setHabLevel] = useState("FORME");
  const [zoneAccessId, setZoneAccessId] = useState("");

  useEffect(() => {
    if (!isUsine) return;
    apiRequest("/equipment", { token }).then((d) => setEquipmentList(d.equipment)).catch(() => {});
    apiRequest("/locaux/zones", { token }).then((d) => setZonesList(d.zones)).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isUsine]);
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    firstName: employee.firstName,
    lastName: employee.lastName,
    position: employee.position || "",
    category: employee.category,
    isActive: employee.isActive,
  });

  const [showHealthForm, setShowHealthForm] = useState(false);
  const [checkDate, setCheckDate] = useState(today());
  const [healthStatus, setHealthStatus] = useState("APTE");
  const [nextCheckDate, setNextCheckDate] = useState("");
  const [healthNotes, setHealthNotes] = useState("");

  const [showTrainingForm, setShowTrainingForm] = useState(false);
  const [topic, setTopic] = useState("");
  const [trainingDate, setTrainingDate] = useState(today());
  const [trainer, setTrainer] = useState("");
  const [durationHours, setDurationHours] = useState("");
  const [trainingNotes, setTrainingNotes] = useState("");

  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleEditSave(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await apiRequest(`/personnel/${employee.id}`, {
        method: "PATCH",
        token,
        body: {
          firstName: editForm.firstName.trim(),
          lastName: editForm.lastName.trim(),
          position: editForm.position.trim() || undefined,
          category: editForm.category,
          isActive: editForm.isActive,
        },
      });
      setEditing(false);
      onChanged();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleAddHealthCheck(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await apiRequest(`/personnel/${employee.id}/health-checks`, {
        method: "POST",
        token,
        body: {
          checkDate,
          status: healthStatus,
          nextCheckDate: nextCheckDate || undefined,
          notes: healthNotes.trim() || undefined,
        },
      });
      setHealthNotes("");
      setShowHealthForm(false);
      onChanged();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleAddTraining(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await apiRequest(`/personnel/${employee.id}/trainings`, {
        method: "POST",
        token,
        body: {
          topic: topic.trim(),
          trainingDate,
          trainer: trainer.trim() || undefined,
          durationHours: durationHours || undefined,
          notes: trainingNotes.trim() || undefined,
        },
      });
      setTopic("");
      setTrainer("");
      setDurationHours("");
      setTrainingNotes("");
      setShowTrainingForm(false);
      onChanged();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleAddHabilitation(e) {
    e.preventDefault();
    setError("");
    if (!habEquipmentId) return;
    setSubmitting(true);
    try {
      await apiRequest(`/personnel/${employee.id}/habilitations`, {
        method: "POST",
        token,
        body: { equipmentId: Number(habEquipmentId), level: habLevel },
      });
      setHabEquipmentId("");
      setHabLevel("FORME");
      onChanged();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleRemoveHabilitation(habilitationId) {
    setError("");
    try {
      await apiRequest(`/personnel/habilitations/${habilitationId}`, { method: "DELETE", token });
      onChanged();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleAddZoneAccess(e) {
    e.preventDefault();
    setError("");
    if (!zoneAccessId) return;
    setSubmitting(true);
    try {
      await apiRequest(`/personnel/${employee.id}/zone-access`, {
        method: "POST",
        token,
        body: { zoneId: Number(zoneAccessId) },
      });
      setZoneAccessId("");
      onChanged();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleRemoveZoneAccess(accessId) {
    setError("");
    try {
      await apiRequest(`/personnel/zone-access/${accessId}`, { method: "DELETE", token });
      onChanged();
    } catch (err) {
      setError(err.message);
    }
  }

  const habilitatedEquipmentIds = new Set((employee.equipmentHabilitations ?? []).map((h) => h.equipment?.id));
  const availableEquipment = equipmentList.filter((eq) => !habilitatedEquipmentIds.has(eq.id));
  const accessZoneIds = new Set((employee.zoneAccess ?? []).map((z) => z.zone?.id));
  const availableZones = zonesList.filter((z) => !accessZoneIds.has(z.id));

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{employee.firstName} {employee.lastName}</h2>
          <button className="modal-close" onClick={onClose} aria-label="Fermer">×</button>
        </div>

        {!editing ? (
          <div className="detail-grid">
            <div><span className="detail-label">Poste</span>{employee.position || "—"}</div>
            <div>
              <span className="detail-label">Catégorie</span>
              <span className="category-badge">{EMPLOYEE_CATEGORY_LABELS[employee.category]}</span>
            </div>
            <div><span className="detail-label">Date d'entrée</span>{employee.startDate ? new Date(employee.startDate).toLocaleDateString("fr-FR") : "—"}</div>
            <div>
              <span className="detail-label">Statut</span>
              <span className={`status-badge ${employee.isActive ? "status-valide" : "status-en_attente"}`}>
                {employee.isActive ? "Actif" : "Inactif"}
              </span>
            </div>
          </div>
        ) : (
          <form onSubmit={handleEditSave} className="stacked-form">
            <div className="field-row">
              <label>
                Prénom
                <input value={editForm.firstName} onChange={(e) => setEditForm({ ...editForm, firstName: e.target.value })} required />
              </label>
              <label>
                Nom
                <input value={editForm.lastName} onChange={(e) => setEditForm({ ...editForm, lastName: e.target.value })} required />
              </label>
            </div>
            <div className="field-row">
              <label>
                Poste
                <input value={editForm.position} onChange={(e) => setEditForm({ ...editForm, position: e.target.value })} />
              </label>
              <label>
                Catégorie de personnel
                <select value={editForm.category} onChange={(e) => setEditForm({ ...editForm, category: e.target.value })}>
                  {EMPLOYEE_CATEGORY_OPTIONS.map((c) => (
                    <option key={c} value={c}>{EMPLOYEE_CATEGORY_LABELS[c]}</option>
                  ))}
                </select>
              </label>
            </div>
            <label className="checkbox-line">
              <input type="checkbox" checked={editForm.isActive} onChange={(e) => setEditForm({ ...editForm, isActive: e.target.checked })} />
              Employé actif
            </label>
            <div className="field-row">
              <button className="btn-primary" type="submit" disabled={submitting}>
                {submitting ? "Enregistrement…" : "Enregistrer les modifications"}
              </button>
              <button type="button" className="btn-secondary" onClick={() => setEditing(false)} disabled={submitting}>
                Annuler
              </button>
            </div>
          </form>
        )}

        {error && <p className="error-text">{error}</p>}

        {canEdit && !editing && (
          <div className="field-row">
            <button type="button" className="btn-link" onClick={() => setEditing(true)}>
              Modifier les informations
            </button>
          </div>
        )}

        {canEdit && (
          <div className="status-actions">
            <button type="button" className="btn-status btn-status-valide" onClick={() => setShowHealthForm((v) => !v)}>
              Ajouter une visite médicale
            </button>
            <button type="button" className="btn-status btn-status-valide" onClick={() => setShowTrainingForm((v) => !v)}>
              Ajouter une formation
            </button>
          </div>
        )}

        {showHealthForm && (
          <form onSubmit={handleAddHealthCheck} className="stacked-form status-change-form">
            <h3>Visite médicale</h3>
            <div className="field-row">
              <label>
                Date de la visite
                <input type="date" value={checkDate} onChange={(e) => setCheckDate(e.target.value)} required />
              </label>
              <label>
                Prochaine visite
                <input type="date" value={nextCheckDate} onChange={(e) => setNextCheckDate(e.target.value)} />
              </label>
            </div>
            <label>
              Résultat
              <select value={healthStatus} onChange={(e) => setHealthStatus(e.target.value)}>
                {Object.entries(HEALTH_STATUS_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </label>
            <label>
              Observations
              <textarea rows={2} value={healthNotes} onChange={(e) => setHealthNotes(e.target.value)} />
            </label>
            <button className="btn-primary" type="submit" disabled={submitting}>
              {submitting ? "Enregistrement…" : "Enregistrer la visite"}
            </button>
          </form>
        )}

        {showTrainingForm && (
          <form onSubmit={handleAddTraining} className="stacked-form status-change-form">
            <h3>Formation</h3>
            <label>
              Sujet
              <input placeholder="ex: Hygiène GMP, Port des EPI…" value={topic} onChange={(e) => setTopic(e.target.value)} required />
            </label>
            <div className="field-row">
              <label>
                Date
                <input type="date" value={trainingDate} onChange={(e) => setTrainingDate(e.target.value)} required />
              </label>
              <label>
                Durée (heures)
                <input type="number" min="0" step="0.5" value={durationHours} onChange={(e) => setDurationHours(e.target.value)} />
              </label>
            </div>
            <label>
              Formateur
              <input value={trainer} onChange={(e) => setTrainer(e.target.value)} />
            </label>
            <label>
              Observations
              <textarea rows={2} value={trainingNotes} onChange={(e) => setTrainingNotes(e.target.value)} />
            </label>
            <button className="btn-primary" type="submit" disabled={submitting}>
              {submitting ? "Enregistrement…" : "Enregistrer la formation"}
            </button>
          </form>
        )}

        <div className="status-history">
          <h3>Visites médicales</h3>
          {!employee.healthChecks || employee.healthChecks.length === 0 ? (
            <p>Aucune visite enregistrée.</p>
          ) : (
            <ul>
              {employee.healthChecks.map((h) => (
                <li key={h.id}>
                  <div className="status-history-line">
                    <span className={`status-badge ${HEALTH_STATUS_BADGE[h.status]}`}>{HEALTH_STATUS_LABELS[h.status]}</span>
                    <span className="detail-muted">
                      {new Date(h.checkDate).toLocaleDateString("fr-FR")}
                      {h.nextCheckDate && ` — prochaine visite ${new Date(h.nextCheckDate).toLocaleDateString("fr-FR")}`}
                    </span>
                  </div>
                  {h.notes && <p className="status-history-obs">{h.notes}</p>}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="status-history">
          <h3>Formations</h3>
          {!employee.trainings || employee.trainings.length === 0 ? (
            <p>Aucune formation enregistrée.</p>
          ) : (
            <ul>
              {employee.trainings.map((t) => (
                <li key={t.id}>
                  <div className="status-history-line">
                    <span className="detail-muted">
                      {new Date(t.trainingDate).toLocaleDateString("fr-FR")}
                      {t.trainer && ` — ${t.trainer}`}
                      {t.durationHours && ` — ${t.durationHours}h`}
                    </span>
                  </div>
                  <p className="status-history-obs">{t.topic}</p>
                  {t.notes && <p className="status-history-obs">{t.notes}</p>}
                </li>
              ))}
            </ul>
          )}
        </div>

        {isUsine && (
        <div className="status-history">
          <h3>Habilitations machines</h3>
          <p className="detail-muted">Niveau GMP par équipement — quelles machines cet employé est autorisé à utiliser, et à quel degré d'autonomie.</p>
          {!employee.equipmentHabilitations || employee.equipmentHabilitations.length === 0 ? (
            <p>Aucune habilitation enregistrée.</p>
          ) : (
            <ul>
              {employee.equipmentHabilitations.map((h) => (
                <li key={h.id}>
                  <div className="status-history-line">
                    <span className="detail-muted">{h.equipment?.name}{h.equipment?.code ? ` (${h.equipment.code})` : ""}</span>
                    <span className={`status-badge ${GMP_LEVEL_BADGE[h.level]}`}>{GMP_LEVEL_LABELS[h.level]}</span>
                  </div>
                  {canEdit && (
                    <button type="button" className="btn-link" onClick={() => handleRemoveHabilitation(h.id)}>
                      Retirer
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
          {canEdit && (
            <form onSubmit={handleAddHabilitation} className="field-row">
              <label style={{ flex: 1 }}>
                Machine
                <select value={habEquipmentId} onChange={(e) => setHabEquipmentId(e.target.value)}>
                  <option value="">— Choisir un équipement —</option>
                  {availableEquipment.map((eq) => (
                    <option key={eq.id} value={eq.id}>{eq.name}</option>
                  ))}
                </select>
              </label>
              <label style={{ flex: 1 }}>
                Niveau GMP
                <select value={habLevel} onChange={(e) => setHabLevel(e.target.value)}>
                  {GMP_LEVEL_OPTIONS.map((lvl) => (
                    <option key={lvl} value={lvl}>{GMP_LEVEL_LABELS[lvl]}</option>
                  ))}
                </select>
              </label>
              <button className="btn-primary" type="submit" disabled={submitting || !habEquipmentId}>
                Ajouter
              </button>
            </form>
          )}
        </div>
        )}

        {isUsine && (
        <div className="status-history">
          <h3>Zones autorisées</h3>
          <p className="detail-muted">Locaux auxquels cet employé a droit d'accès.</p>
          {!employee.zoneAccess || employee.zoneAccess.length === 0 ? (
            <p>Aucune zone autorisée.</p>
          ) : (
            <ul>
              {employee.zoneAccess.map((z) => (
                <li key={z.id}>
                  <div className="status-history-line">
                    <span className="detail-muted">{z.zone?.name}</span>
                  </div>
                  {canEdit && (
                    <button type="button" className="btn-link" onClick={() => handleRemoveZoneAccess(z.id)}>
                      Retirer
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
          {canEdit && (
            <form onSubmit={handleAddZoneAccess} className="field-row">
              <label style={{ flex: 1 }}>
                Zone
                <select value={zoneAccessId} onChange={(e) => setZoneAccessId(e.target.value)}>
                  <option value="">— Choisir une zone —</option>
                  {availableZones.map((z) => (
                    <option key={z.id} value={z.id}>{z.name}</option>
                  ))}
                </select>
              </label>
              <button className="btn-primary" type="submit" disabled={submitting || !zoneAccessId}>
                Ajouter
              </button>
            </form>
          )}
        </div>
        )}
      </div>
    </div>
  );
}
