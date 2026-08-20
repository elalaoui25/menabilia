import { useState } from "react";
import { apiRequest } from "../../../api/client";
import { useAuth } from "../../../context/AuthContext";
import { ALERT_LABELS, ALERT_BADGE_CLASS } from "./alertLevels";
import { FileAttachButton } from "../../../components/FileAttachButton";

function toDateInput(value) {
  return value ? new Date(value).toISOString().slice(0, 10) : "";
}

export function DeviceDetailModal({ device, canEdit, onClose, onChanged, onDeleted }) {
  const { token } = useAuth();
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    name: device.name,
    reference: device.reference || "",
    serialNumber: device.serialNumber || "",
    location: device.location || "",
    calibrationFrequencyMonths: device.calibrationFrequencyMonths,
    status: device.status,
  });

  const [calibrationDate, setCalibrationDate] = useState(new Date().toISOString().slice(0, 10));
  const [nextDueDate, setNextDueDate] = useState("");
  const [provider, setProvider] = useState("");
  const [certificateNumber, setCertificateNumber] = useState("");
  const [isConform, setIsConform] = useState(true);
  const [notes, setNotes] = useState("");

  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function handleEditSave(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await apiRequest(`/devices/${device.id}`, {
        method: "PATCH",
        token,
        body: {
          name: editForm.name.trim(),
          reference: editForm.reference.trim() || undefined,
          serialNumber: editForm.serialNumber.trim() || undefined,
          location: editForm.location.trim() || undefined,
          calibrationFrequencyMonths: Number(editForm.calibrationFrequencyMonths),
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
    if (!window.confirm("Supprimer définitivement cet appareil ?")) return;
    setError("");
    setDeleting(true);
    try {
      await apiRequest(`/devices/${device.id}`, { method: "DELETE", token });
      onDeleted();
    } catch (err) {
      setError(err.message);
      setDeleting(false);
    }
  }

  async function handleAddCalibration(e) {
    e.preventDefault();
    setError("");
    if (!nextDueDate) {
      setError("Indique la prochaine échéance d'étalonnage.");
      return;
    }
    setSubmitting(true);
    try {
      await apiRequest(`/devices/${device.id}/calibrations`, {
        method: "POST",
        token,
        body: {
          calibrationDate,
          nextDueDate,
          provider: provider.trim() || undefined,
          certificateNumber: certificateNumber.trim() || undefined,
          isConform,
          notes: notes.trim() || undefined,
        },
      });
      setProvider("");
      setCertificateNumber("");
      setNotes("");
      setIsConform(true);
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
          <h2>{device.name}</h2>
          <button className="modal-close" onClick={onClose} aria-label="Fermer">×</button>
        </div>

        {!editing ? (
          <div className="detail-grid">
            <div><span className="detail-label">Référence</span>{device.reference || "—"}</div>
            <div><span className="detail-label">N° de série</span>{device.serialNumber || "—"}</div>
            <div><span className="detail-label">Emplacement</span>{device.location || "—"}</div>
            <div><span className="detail-label">Fréquence d'étalonnage</span>{device.calibrationFrequencyMonths} mois</div>
            <div><span className="detail-label">Dernier étalonnage</span>{device.lastCalibrationDate ? new Date(device.lastCalibrationDate).toLocaleDateString("fr-FR") : "—"}</div>
            <div><span className="detail-label">Prochaine échéance</span>{device.nextCalibrationDate ? new Date(device.nextCalibrationDate).toLocaleDateString("fr-FR") : "—"}</div>
            <div>
              <span className="detail-label">Statut</span>
              <span className={`status-badge ${ALERT_BADGE_CLASS[device.alertLevel]}`}>{ALERT_LABELS[device.alertLevel]}</span>
            </div>
          </div>
        ) : (
          <form onSubmit={handleEditSave} className="stacked-form">
            <label>
              Nom de l'appareil
              <input value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} required />
            </label>
            <div className="field-row">
              <label>
                Référence / modèle
                <input value={editForm.reference} onChange={(e) => setEditForm({ ...editForm, reference: e.target.value })} />
              </label>
              <label>
                N° de série
                <input value={editForm.serialNumber} onChange={(e) => setEditForm({ ...editForm, serialNumber: e.target.value })} />
              </label>
            </div>
            <div className="field-row">
              <label>
                Emplacement
                <input value={editForm.location} onChange={(e) => setEditForm({ ...editForm, location: e.target.value })} />
              </label>
              <label>
                Fréquence d'étalonnage (mois)
                <input type="number" min="1" value={editForm.calibrationFrequencyMonths} onChange={(e) => setEditForm({ ...editForm, calibrationFrequencyMonths: e.target.value })} required />
              </label>
            </div>
            <label>
              Statut
              <select value={editForm.status} onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}>
                <option value="ACTIF">Actif</option>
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
              {deleting ? "Suppression…" : "Supprimer l'appareil"}
            </button>
          </div>
        )}

        {canEdit && (
          <form onSubmit={handleAddCalibration} className="stacked-form status-change-form">
            <h3>Nouvel étalonnage</h3>
            <div className="field-row">
              <label>
                Date d'étalonnage
                <input type="date" value={calibrationDate} onChange={(e) => setCalibrationDate(e.target.value)} required />
              </label>
              <label>
                Prochaine échéance
                <input type="date" value={nextDueDate} onChange={(e) => setNextDueDate(e.target.value)} required />
              </label>
            </div>
            <div className="field-row">
              <label>
                Organisme étalonneur
                <input value={provider} onChange={(e) => setProvider(e.target.value)} />
              </label>
              <label>
                N° de certificat
                <input value={certificateNumber} onChange={(e) => setCertificateNumber(e.target.value)} />
              </label>
            </div>
            <label className="checkbox-line">
              <input type="checkbox" checked={isConform} onChange={(e) => setIsConform(e.target.checked)} />
              Conforme
            </label>
            <label>
              Observations
              <textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
            </label>

            {error && <p className="error-text">{error}</p>}
            <button className="btn-primary" type="submit" disabled={submitting}>
              {submitting ? "Enregistrement…" : "Enregistrer l'étalonnage"}
            </button>
          </form>
        )}

        <div className="status-history">
          <h3>Historique d'étalonnage</h3>
          {!device.calibrations || device.calibrations.length === 0 ? (
            <p>Aucun étalonnage enregistré.</p>
          ) : (
            <ul>
              {device.calibrations.map((c) => (
                <li key={c.id}>
                  <div className="status-history-line">
                    <span className={`status-badge ${c.isConform ? "status-valide" : "status-refuse"}`}>
                      {c.isConform ? "Conforme" : "Non conforme"}
                    </span>
                    <span className="detail-muted">
                      {new Date(c.calibrationDate).toLocaleDateString("fr-FR")} — prochaine échéance {new Date(c.nextDueDate).toLocaleDateString("fr-FR")}
                      {c.recordedBy ? ` — ${c.recordedBy.firstName} ${c.recordedBy.lastName}` : ""}
                    </span>
                  </div>
                  {(c.provider || c.certificateNumber) && (
                    <p className="status-history-obs">
                      {c.provider}{c.provider && c.certificateNumber ? " — " : ""}{c.certificateNumber && `N° ${c.certificateNumber}`}
                    </p>
                  )}
                  {c.notes && <p className="status-history-obs">{c.notes}</p>}
                  {canEdit && (
                    <FileAttachButton
                      uploadUrl={`/devices/calibrations/${c.id}/report`}
                      currentFileName={c.reportFile}
                      fileName={c.reportOriginalName}
                      label="Joindre le rapport laboratoire"
                      onUploaded={() => onChanged()}
                    />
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
