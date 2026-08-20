import { useEffect, useState } from "react";
import { apiRequest } from "../../../api/client";
import { useAuth } from "../../../context/AuthContext";
import { HotEvalForm, ColdEvalForm } from "./EvalForms";

export function AttendeeEvalModal({ attendeeId, canEdit, initialForm, onClose, onChanged }) {
  const { token } = useAuth();
  const [attendee, setAttendee] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [openForm, setOpenForm] = useState(initialForm || null); // "hot" | "cold" | null

  async function load() {
    setLoading(true);
    try {
      const data = await apiRequest(`/formation/attendees/${attendeeId}`, { token });
      setAttendee(data.attendee);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attendeeId]);

  async function submitHotEval({ answers }) {
    const data = await apiRequest(`/formation/attendees/${attendeeId}/hot-eval`, {
      method: "PATCH",
      token,
      body: { answers },
    });
    const updated = data.session.attendees.find((a) => a.id === attendeeId) || data.session.attendees[0];
    setAttendee((prev) => ({ ...prev, ...updated }));
    setOpenForm(null);
    onChanged?.();
  }

  async function submitColdEval(payload) {
    const data = await apiRequest(`/formation/attendees/${attendeeId}/cold-eval`, {
      method: "PATCH",
      token,
      body: payload,
    });
    const updated = data.session.attendees.find((a) => a.id === attendeeId) || data.session.attendees[0];
    setAttendee((prev) => ({ ...prev, ...updated }));
    setOpenForm(null);
    onChanged?.();
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{attendee ? `${attendee.employee.firstName} ${attendee.employee.lastName}` : "…"}</h2>
          <button className="modal-close" onClick={onClose} aria-label="Fermer">×</button>
        </div>

        {loading ? (
          <p>Chargement…</p>
        ) : attendee ? (
          <>
            <div className="detail-grid">
              <div><span className="detail-label">Module</span>{attendee.session.module.title}</div>
              <div><span className="detail-label">Date de session</span>{new Date(attendee.session.sessionDate).toLocaleDateString("fr-FR")}</div>
              <div>
                <span className="detail-label">Évaluation à chaud</span>
                {attendee.hotEvalDate ? `Renseignée le ${new Date(attendee.hotEvalDate).toLocaleDateString("fr-FR")}` : "Non renseignée"}
              </div>
              <div>
                <span className="detail-label">Évaluation à froid</span>
                {attendee.coldEvalDate ? `Renseignée le ${new Date(attendee.coldEvalDate).toLocaleDateString("fr-FR")}` : "Non renseignée"}
              </div>
            </div>

            {error && <p className="error-text">{error}</p>}

            {canEdit && (
              <div className="status-actions">
                <button type="button" className="btn-status btn-status-valide" onClick={() => setOpenForm(openForm === "hot" ? null : "hot")}>
                  {attendee.hotEvalDate ? "Modifier éval. à chaud" : "Évaluation à chaud"}
                </button>
                <button type="button" className="btn-status btn-status-valide" onClick={() => setOpenForm(openForm === "cold" ? null : "cold")}>
                  {attendee.coldEvalDate ? "Modifier éval. à froid" : "Évaluation à froid"}
                </button>
              </div>
            )}

            {openForm === "hot" && (
              <HotEvalForm attendee={attendee} onSubmit={submitHotEval} onCancel={() => setOpenForm(null)} />
            )}
            {openForm === "cold" && (
              <ColdEvalForm attendee={attendee} onSubmit={submitColdEval} onCancel={() => setOpenForm(null)} />
            )}
          </>
        ) : null}
      </div>
    </div>
  );
}
