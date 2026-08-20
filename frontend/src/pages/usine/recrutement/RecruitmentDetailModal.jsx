import { useEffect, useState } from "react";
import { apiRequest, apiUpload, fileUrl } from "../../../api/client";
import { useAuth } from "../../../context/AuthContext";
import { REQUEST_TYPE_LABELS, STATUS_LABELS, STATUS_BADGE, DOC_TYPES } from "./recruitmentLabels";
import { EMPLOYEE_CATEGORY_LABELS } from "../personnel/personnelLabels";

const today = () => new Date().toISOString().slice(0, 10);

function DocumentRow({ request, docType, label, canEdit, onUploaded }) {
  const { token } = useAuth();
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const attachment = request.attachments.find((a) => a.docType === docType);
  const url = attachment ? fileUrl(attachment.file) : null;

  async function handleChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    setUploading(true);
    try {
      const data = await apiUpload(`/recruitment/${request.id}/documents/${docType}`, { file, token });
      onUploaded(data.request);
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  return (
    <div className="file-attach">
      <span className="detail-label" style={{ display: "block", width: "100%" }}>{label}</span>
      {url && (
        <a href={url} target="_blank" rel="noreferrer" className="file-attach-link">
          📎 {attachment.originalName}
        </a>
      )}
      {canEdit && (
        <label className="btn-link" style={{ cursor: "pointer" }}>
          {uploading ? "Envoi…" : url ? "Remplacer le fichier" : "Joindre le document"}
          <input type="file" accept=".pdf,.jpg,.jpeg,.png" style={{ display: "none" }} onChange={handleChange} />
        </label>
      )}
      {error && <p className="error-text">{error}</p>}
    </div>
  );
}

export function RecruitmentDetailModal({ requestId, canEdit, onClose, onChanged }) {
  const { token } = useAuth();
  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [visaName, setVisaName] = useState("");
  const [showReject, setShowReject] = useState(false);
  const [rejectionNotes, setRejectionNotes] = useState("");
  const [showTransfer, setShowTransfer] = useState(false);
  const [transferForm, setTransferForm] = useState({ firstName: "", lastName: "", startDate: today() });
  const [submitting, setSubmitting] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const data = await apiRequest(`/recruitment/${requestId}`, { token });
      setRequest(data.request);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [requestId]);

  async function handleAction(action, body) {
    setError("");
    setSubmitting(true);
    try {
      const data = await apiRequest(`/recruitment/${requestId}/${action}`, { method: "POST", token, body });
      setRequest(data.request);
      setVisaName("");
      setShowReject(false);
      setRejectionNotes("");
      onChanged?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleTransfer(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const data = await apiRequest(`/recruitment/${requestId}/transfer-to-personnel`, {
        method: "POST",
        token,
        body: {
          firstName: transferForm.firstName.trim(),
          lastName: transferForm.lastName.trim(),
          startDate: transferForm.startDate || undefined,
        },
      });
      setRequest(data.request);
      setShowTransfer(false);
      onChanged?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading || !request) {
    return (
      <div className="modal-overlay" onClick={onClose}>
        <div className="modal-card" onClick={(e) => e.stopPropagation()}>
          <div className="modal-header">
            <h2>Demande de recrutement</h2>
            <button className="modal-close" onClick={onClose} aria-label="Fermer">×</button>
          </div>
          {loading ? <p>Chargement…</p> : <p className="error-text">{error || "Introuvable."}</p>}
        </div>
      </div>
    );
  }

  const r = request;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{r.jobTitle}</h2>
          <button className="modal-close" onClick={onClose} aria-label="Fermer">×</button>
        </div>

        <div className="detail-grid">
          <div><span className="detail-label">Date de la demande</span>{new Date(r.requestDate).toLocaleDateString("fr-FR")}</div>
          <div><span className="detail-label">Demandeur</span>{r.requestedByName}</div>
          <div><span className="detail-label">Département</span><span className="category-badge">{EMPLOYEE_CATEGORY_LABELS[r.department]}</span></div>
          <div><span className="detail-label">Nature</span>{REQUEST_TYPE_LABELS[r.requestType]}</div>
          <div>
            <span className="detail-label">Statut</span>
            <span className={`status-badge ${STATUS_BADGE[r.status]}`}>{STATUS_LABELS[r.status]}</span>
          </div>
          {r.sources && <div><span className="detail-label">Sources</span>{r.sources}</div>}
          {r.trainingLevel && <div><span className="detail-label">Niveau de formation</span>{r.trainingLevel}</div>}
          {r.experienceRequired && <div><span className="detail-label">Expérience proposée</span>{r.experienceRequired}</div>}
          {r.productionHeadcount && <div><span className="detail-label">Effectif production</span>{r.productionHeadcount}</div>}
        </div>

        {r.mission && (
          <div className="detail-notes">
            <span className="detail-label">Mission</span>
            <p style={{ whiteSpace: "pre-line" }}>{r.mission}</p>
          </div>
        )}

        <div className="status-history">
          <h3>Visas</h3>
          <p className="detail-muted">
            Visa RH : {r.rhVisaByName ? `${r.rhVisaByName} le ${new Date(r.rhVisaAt).toLocaleDateString("fr-FR")}` : "en attente"}
          </p>
          <p className="detail-muted">
            Approbation DG : {r.dgApprovalByName ? `${r.dgApprovalByName} le ${new Date(r.dgApprovalAt).toLocaleDateString("fr-FR")}` : "en attente"}
          </p>
          {r.rejectionNotes && <p className="error-text">Refusée — {r.rejectionNotes}</p>}
        </div>

        {error && <p className="error-text">{error}</p>}

        {canEdit && (r.status === "EN_ATTENTE" || r.status === "VALIDEE_RH") && (
          <>
            <label>
              Nom du visa
              <input value={visaName} onChange={(e) => setVisaName(e.target.value)} placeholder="Nom de la personne qui valide" />
            </label>
            <div className="status-actions">
              {r.status === "EN_ATTENTE" && (
                <button
                  type="button"
                  className="btn-status btn-status-valide"
                  disabled={submitting || !visaName.trim()}
                  onClick={() => handleAction("validate-rh", { visaByName: visaName.trim() })}
                >
                  Viser RH
                </button>
              )}
              {r.status === "VALIDEE_RH" && (
                <button
                  type="button"
                  className="btn-status btn-status-valide"
                  disabled={submitting || !visaName.trim()}
                  onClick={() => handleAction("approve-dg", { visaByName: visaName.trim() })}
                >
                  Approuver (DG)
                </button>
              )}
              <button type="button" className="btn-status btn-status-refuse" disabled={submitting} onClick={() => setShowReject((v) => !v)}>
                Refuser
              </button>
            </div>
          </>
        )}

        {showReject && (
          <form className="stacked-form status-change-form" onSubmit={(e) => { e.preventDefault(); handleAction("reject", { rejectionNotes: rejectionNotes.trim() }); }}>
            <label>
              Motif du refus
              <textarea rows={2} value={rejectionNotes} onChange={(e) => setRejectionNotes(e.target.value)} required />
            </label>
            <button className="btn-primary" type="submit" disabled={submitting}>Confirmer le refus</button>
          </form>
        )}

        <div className="status-history">
          <h3>Documents joints</h3>
          {DOC_TYPES.map((d) => (
            <DocumentRow key={d.key} request={r} docType={d.key} label={d.label} canEdit={canEdit} onUploaded={setRequest} />
          ))}
        </div>

        {canEdit && r.status === "APPROUVEE_DG" && (
          showTransfer ? (
            <form className="stacked-form status-change-form" onSubmit={handleTransfer}>
              <h3>Transférer vers Personnel</h3>
              <div className="field-row">
                <label>
                  Prénom
                  <input value={transferForm.firstName} onChange={(e) => setTransferForm({ ...transferForm, firstName: e.target.value })} required />
                </label>
                <label>
                  Nom
                  <input value={transferForm.lastName} onChange={(e) => setTransferForm({ ...transferForm, lastName: e.target.value })} required />
                </label>
              </div>
              <label>
                Date d'entrée
                <input type="date" value={transferForm.startDate} onChange={(e) => setTransferForm({ ...transferForm, startDate: e.target.value })} />
              </label>
              <button className="btn-primary" type="submit" disabled={submitting}>
                {submitting ? "Transfert…" : "Confirmer le transfert"}
              </button>
            </form>
          ) : (
            <div className="status-actions">
              <button type="button" className="btn-primary" onClick={() => setShowTransfer(true)}>
                Transférer vers Personnel
              </button>
            </div>
          )
        )}

        {r.linkedEmployee && (
          <p className="detail-muted">
            Transférée vers Personnel — {r.linkedEmployee.firstName} {r.linkedEmployee.lastName}
          </p>
        )}
      </div>
    </div>
  );
}
