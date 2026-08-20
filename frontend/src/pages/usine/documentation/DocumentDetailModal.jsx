import { useState } from "react";
import { apiRequest } from "../../../api/client";
import { useAuth } from "../../../context/AuthContext";
import { FileAttachButton } from "../../../components/FileAttachButton";
import { DOC_STATUS_LABELS, DOC_STATUS_BADGE } from "./docLabels";

export function DocumentDetailModal({ document, canEdit, onClose, onChanged }) {
  const { token } = useAuth();
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    title: document.title,
    reference: document.reference || "",
    version: document.version,
    category: document.category || "",
    status: document.status,
    approvedBy: document.approvedBy || "",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSave(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await apiRequest(`/documentation/documents/${document.id}`, {
        method: "PATCH",
        token,
        body: {
          title: editForm.title.trim(),
          reference: editForm.reference.trim() || undefined,
          version: editForm.version.trim(),
          category: editForm.category.trim() || undefined,
          status: editForm.status,
          approvedBy: editForm.approvedBy.trim() || undefined,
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

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{document.title}</h2>
          <button className="modal-close" onClick={onClose} aria-label="Fermer">×</button>
        </div>

        {!editing ? (
          <div className="detail-grid">
            <div><span className="detail-label">Référence</span>{document.reference || "—"}</div>
            <div><span className="detail-label">Version</span>{document.version}</div>
            <div><span className="detail-label">Catégorie</span>{document.category || "—"}</div>
            <div>
              <span className="detail-label">Statut</span>
              <span className={`status-badge ${DOC_STATUS_BADGE[document.status]}`}>{DOC_STATUS_LABELS[document.status]}</span>
            </div>
            <div><span className="detail-label">Approuvé par</span>{document.approvedBy || "—"}</div>
            <div><span className="detail-label">Date d'approbation</span>{document.approvedDate ? new Date(document.approvedDate).toLocaleDateString("fr-FR") : "—"}</div>
          </div>
        ) : (
          <form onSubmit={handleSave} className="stacked-form">
            <label>
              Titre
              <input value={editForm.title} onChange={(e) => setEditForm({ ...editForm, title: e.target.value })} required />
            </label>
            <div className="field-row">
              <label>
                Référence
                <input value={editForm.reference} onChange={(e) => setEditForm({ ...editForm, reference: e.target.value })} />
              </label>
              <label>
                Version
                <input value={editForm.version} onChange={(e) => setEditForm({ ...editForm, version: e.target.value })} required />
              </label>
            </div>
            <label>
              Catégorie
              <input value={editForm.category} onChange={(e) => setEditForm({ ...editForm, category: e.target.value })} />
            </label>
            <label>
              Approuvé par
              <input value={editForm.approvedBy} onChange={(e) => setEditForm({ ...editForm, approvedBy: e.target.value })} />
            </label>
            <label>
              Statut
              <select value={editForm.status} onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}>
                <option value="ACTIF">Actif</option>
                <option value="OBSOLETE">Obsolète</option>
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

        {error && <p className="error-text">{error}</p>}

        {canEdit && !editing && (
          <button type="button" className="btn-link" onClick={() => setEditing(true)}>
            Modifier les informations
          </button>
        )}

        {canEdit && (
          <label>
            Fichier du document
            <FileAttachButton
              uploadUrl={`/documentation/documents/${document.id}/file`}
              currentFileName={document.file}
              fileName={document.fileOriginalName}
              label="Joindre le fichier"
              onUploaded={onChanged}
            />
          </label>
        )}
      </div>
    </div>
  );
}
