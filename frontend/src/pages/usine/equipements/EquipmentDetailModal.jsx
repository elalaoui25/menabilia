import { useState } from "react";
import { apiRequest } from "../../../api/client";
import { useAuth } from "../../../context/AuthContext";
import {
  EQUIPMENT_STATUS_LABELS,
  EQUIPMENT_STATUS_BADGE,
  MAINTENANCE_TYPE_LABELS,
  MAINTENANCE_TYPE_BADGE,
  MAINTENANCE_STATUS_LABELS,
  MAINTENANCE_STATUS_BADGE,
} from "./maintenanceLabels";

const today = () => new Date().toISOString().slice(0, 10);

function CompleteRecordForm({ record, onDone }) {
  const { token } = useAuth();
  const [completedDate, setCompletedDate] = useState(today());
  const [technician, setTechnician] = useState("");
  const [actionsTaken, setActionsTaken] = useState("");
  const [partsReplaced, setPartsReplaced] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await apiRequest(`/equipment/maintenance-records/${record.id}/complete`, {
        method: "PATCH",
        token,
        body: {
          completedDate,
          technician: technician.trim() || undefined,
          actionsTaken: actionsTaken.trim() || undefined,
          partsReplaced: partsReplaced.trim() || undefined,
          notes: notes.trim() || undefined,
        },
      });
      onDone();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="stacked-form status-change-form">
      <label>
        Date de clôture
        <input type="date" value={completedDate} onChange={(e) => setCompletedDate(e.target.value)} required />
      </label>
      <label>
        Technicien
        <input value={technician} onChange={(e) => setTechnician(e.target.value)} />
      </label>
      <label>
        Actions réalisées
        <textarea rows={2} value={actionsTaken} onChange={(e) => setActionsTaken(e.target.value)} />
      </label>
      <label>
        Pièces remplacées
        <input value={partsReplaced} onChange={(e) => setPartsReplaced(e.target.value)} />
      </label>
      <label>
        Observations
        <textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
      </label>
      {error && <p className="error-text">{error}</p>}
      <button className="btn-primary" type="submit" disabled={submitting}>
        {submitting ? "Enregistrement…" : "Clôturer l'intervention"}
      </button>
    </form>
  );
}

export function EquipmentDetailModal({ equipment, canEdit, onClose, onChanged, onDeleted }) {
  const { token } = useAuth();
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    name: equipment.name,
    reference: equipment.reference || "",
    code: equipment.code || "",
    location: equipment.location || "",
    status: equipment.status,
  });

  const [showBreakdown, setShowBreakdown] = useState(false);
  const [breakdownDescription, setBreakdownDescription] = useState("");

  const [showPreventive, setShowPreventive] = useState(false);
  const [scheduledDate, setScheduledDate] = useState(today());
  const [preventiveDescription, setPreventiveDescription] = useState("");

  const [completingId, setCompletingId] = useState(null);

  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function handleEditSave(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await apiRequest(`/equipment/${equipment.id}`, {
        method: "PATCH",
        token,
        body: {
          name: editForm.name.trim(),
          reference: editForm.reference.trim() || undefined,
          code: editForm.code.trim() || undefined,
          location: editForm.location.trim() || undefined,
          status: editForm.status,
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

  async function handleDelete() {
    if (!window.confirm("Supprimer définitivement cet équipement ?")) return;
    setError("");
    setDeleting(true);
    try {
      await apiRequest(`/equipment/${equipment.id}`, { method: "DELETE", token });
      onDeleted();
    } catch (err) {
      setError(err.message);
      setDeleting(false);
    }
  }

  async function handleBreakdown(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await apiRequest(`/equipment/${equipment.id}/breakdown`, {
        method: "POST",
        token,
        body: { description: breakdownDescription.trim() },
      });
      setShowBreakdown(false);
      setBreakdownDescription("");
      onChanged();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handlePreventive(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await apiRequest(`/equipment/${equipment.id}/preventive`, {
        method: "POST",
        token,
        body: { scheduledDate, description: preventiveDescription.trim() || undefined },
      });
      setShowPreventive(false);
      setPreventiveDescription("");
      onChanged();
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
          <h2>{equipment.name}</h2>
          <button className="modal-close" onClick={onClose} aria-label="Fermer">×</button>
        </div>

        {!editing ? (
          <div className="detail-grid">
            <div><span className="detail-label">Référence</span>{equipment.reference || "—"}</div>
            <div><span className="detail-label">Code</span>{equipment.code || "—"}</div>
            <div><span className="detail-label">Emplacement</span>{equipment.location || "—"}</div>
            <div>
              <span className="detail-label">Statut</span>
              <span className={`status-badge ${EQUIPMENT_STATUS_BADGE[equipment.status]}`}>{EQUIPMENT_STATUS_LABELS[equipment.status]}</span>
            </div>
          </div>
        ) : (
          <form onSubmit={handleEditSave} className="stacked-form">
            <label>
              Nom du matériel
              <input value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} required />
            </label>
            <div className="field-row">
              <label>
                Référence
                <input value={editForm.reference} onChange={(e) => setEditForm({ ...editForm, reference: e.target.value })} />
              </label>
              <label>
                Code
                <input value={editForm.code} onChange={(e) => setEditForm({ ...editForm, code: e.target.value })} />
              </label>
            </div>
            <label>
              Emplacement
              <input value={editForm.location} onChange={(e) => setEditForm({ ...editForm, location: e.target.value })} />
            </label>
            <label>
              Statut
              <select value={editForm.status} onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}>
                <option value="OPERATIONNEL">Opérationnel</option>
                <option value="EN_PANNE">En panne</option>
                <option value="HORS_SERVICE">Hors service</option>
              </select>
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

        {canEdit && !editing && (
          <div className="field-row">
            <button type="button" className="btn-link" onClick={() => setEditing(true)}>
              Modifier les informations
            </button>
            <button
              type="button"
              className="btn-status btn-status-refuse"
              disabled={deleting}
              onClick={handleDelete}
            >
              {deleting ? "Suppression…" : "Supprimer l'équipement"}
            </button>
          </div>
        )}

        {canEdit && (
          <div className="status-actions">
            {equipment.status !== "EN_PANNE" && (
              <button type="button" className="btn-status btn-status-refuse" onClick={() => setShowBreakdown((v) => !v)}>
                Déclarer une panne
              </button>
            )}
            <button type="button" className="btn-status btn-status-valide" onClick={() => setShowPreventive((v) => !v)}>
              Planifier une maintenance préventive
            </button>
          </div>
        )}

        {showBreakdown && (
          <form onSubmit={handleBreakdown} className="stacked-form status-change-form">
            <h3>Déclaration de panne</h3>
            <label>
              Description de la panne
              <textarea
                rows={2}
                value={breakdownDescription}
                onChange={(e) => setBreakdownDescription(e.target.value)}
                required
              />
            </label>
            <button className="btn-primary" type="submit" disabled={submitting || !breakdownDescription.trim()}>
              {submitting ? "Enregistrement…" : "Confirmer la panne"}
            </button>
          </form>
        )}

        {showPreventive && (
          <form onSubmit={handlePreventive} className="stacked-form status-change-form">
            <h3>Planification maintenance préventive</h3>
            <label>
              Date prévue
              <input type="date" value={scheduledDate} onChange={(e) => setScheduledDate(e.target.value)} required />
            </label>
            <label>
              Description
              <textarea rows={2} value={preventiveDescription} onChange={(e) => setPreventiveDescription(e.target.value)} />
            </label>
            <button className="btn-primary" type="submit" disabled={submitting}>
              {submitting ? "Enregistrement…" : "Planifier"}
            </button>
          </form>
        )}

        {error && <p className="error-text">{error}</p>}

        <div className="status-history">
          <h3>Fiche de suivi de maintenance</h3>
          {!equipment.maintenanceRecords || equipment.maintenanceRecords.length === 0 ? (
            <p>Aucune intervention enregistrée.</p>
          ) : (
            <ul>
              {equipment.maintenanceRecords.map((r) => (
                <li key={r.id}>
                  <div className="status-history-line">
                    <span className={`status-badge ${MAINTENANCE_TYPE_BADGE[r.type]}`}>{MAINTENANCE_TYPE_LABELS[r.type]}</span>
                    <span className={`status-badge ${MAINTENANCE_STATUS_BADGE[r.status]}`}>{MAINTENANCE_STATUS_LABELS[r.status]}</span>
                    <span className="detail-muted">
                      {r.scheduledDate && `Prévue le ${new Date(r.scheduledDate).toLocaleDateString("fr-FR")} — `}
                      {r.completedDate && `Clôturée le ${new Date(r.completedDate).toLocaleDateString("fr-FR")} — `}
                      {r.recordedBy ? `${r.recordedBy.firstName} ${r.recordedBy.lastName}` : ""}
                    </span>
                  </div>
                  {r.description && <p className="status-history-obs">{r.description}</p>}
                  {r.technician && <p className="status-history-obs">Technicien : {r.technician}</p>}
                  {r.actionsTaken && <p className="status-history-obs">Actions : {r.actionsTaken}</p>}
                  {r.partsReplaced && <p className="status-history-obs">Pièces remplacées : {r.partsReplaced}</p>}
                  {r.notes && <p className="status-history-obs">{r.notes}</p>}

                  {canEdit && r.status !== "TERMINEE" && (
                    completingId === r.id ? (
                      <CompleteRecordForm
                        record={r}
                        onDone={() => {
                          setCompletingId(null);
                          onChanged();
                        }}
                      />
                    ) : (
                      <button type="button" className="btn-link" onClick={() => setCompletingId(r.id)}>
                        Clôturer cette intervention
                      </button>
                    )
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
