import { useEffect, useState } from "react";
import { apiRequest } from "../../../api/client";
import { useAuth } from "../../../context/AuthContext";
import { HotEvalForm, ColdEvalForm } from "./EvalForms";

export function SessionDetailModal({ sessionId, canEdit, onClose, onChanged }) {
  const { token } = useAuth();
  const [session, setSession] = useState(null);
  const [employees, setEmployees] = useState([]);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState("");
  const [openForm, setOpenForm] = useState(null); // `${attendeeId}-hot` or `${attendeeId}-cold`
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const [sessionData, employeesData] = await Promise.all([
        apiRequest(`/formation/sessions/${sessionId}`, { token }),
        apiRequest("/personnel", { token }),
      ]);
      setSession(sessionData.session);
      setEmployees(employeesData.employees);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId]);

  async function handleAddAttendee(e) {
    e.preventDefault();
    setError("");
    if (!selectedEmployeeId) return;
    setSubmitting(true);
    try {
      const data = await apiRequest(`/formation/sessions/${sessionId}/attendees`, {
        method: "POST",
        token,
        body: { employeeId: Number(selectedEmployeeId) },
      });
      setSession(data.session);
      setSelectedEmployeeId("");
      onChanged?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function submitHotEval(attendeeId, { answers }) {
    const data = await apiRequest(`/formation/attendees/${attendeeId}/hot-eval`, {
      method: "PATCH",
      token,
      body: { answers },
    });
    setSession(data.session);
    setOpenForm(null);
    onChanged?.();
  }

  async function submitColdEval(attendeeId, payload) {
    const data = await apiRequest(`/formation/attendees/${attendeeId}/cold-eval`, {
      method: "PATCH",
      token,
      body: payload,
    });
    setSession(data.session);
    setOpenForm(null);
    onChanged?.();
  }

  const attendeeEmployeeIds = new Set((session?.attendees ?? []).map((a) => a.employee.id));
  const availableEmployees = employees.filter((e) => !attendeeEmployeeIds.has(e.id));

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Session — {session?.planEntry?.module?.title || "…"}</h2>
          <button className="modal-close" onClick={onClose} aria-label="Fermer">×</button>
        </div>

        {loading ? (
          <p>Chargement…</p>
        ) : session ? (
          <>
            <div className="detail-grid">
              <div><span className="detail-label">Date</span>{new Date(session.sessionDate).toLocaleDateString("fr-FR")}</div>
              <div><span className="detail-label">Formateur</span>{session.trainer || "—"}</div>
              <div><span className="detail-label">Lieu</span>{session.location || "—"}</div>
            </div>

            {error && <p className="error-text">{error}</p>}

            {canEdit && (
              <form onSubmit={handleAddAttendee} className="field-row">
                <label style={{ flex: 1 }}>
                  Ajouter un participant
                  <select value={selectedEmployeeId} onChange={(e) => setSelectedEmployeeId(e.target.value)}>
                    <option value="">— Choisir un employé —</option>
                    {availableEmployees.map((emp) => (
                      <option key={emp.id} value={emp.id}>{emp.firstName} {emp.lastName}</option>
                    ))}
                  </select>
                </label>
                <button className="btn-primary" type="submit" disabled={submitting || !selectedEmployeeId}>
                  Ajouter
                </button>
              </form>
            )}

            <div className="status-history">
              <h3>Participants</h3>
              {!session.attendees || session.attendees.length === 0 ? (
                <p>Aucun participant enregistré.</p>
              ) : (
                <ul>
                  {session.attendees.map((a) => (
                    <li key={a.id}>
                      <div className="status-history-line">
                        <span className="detail-muted">{a.employee.firstName} {a.employee.lastName}</span>
                      </div>
                      <p className="status-history-obs">
                        Évaluation à chaud : {a.hotEvalDate ? `renseignée le ${new Date(a.hotEvalDate).toLocaleDateString("fr-FR")}` : "non renseignée"}
                      </p>
                      <p className="status-history-obs">
                        Évaluation à froid : {a.coldEvalDate ? `renseignée le ${new Date(a.coldEvalDate).toLocaleDateString("fr-FR")}` : "non renseignée"}
                      </p>
                      {canEdit && (
                        <div className="field-row">
                          <button type="button" className="btn-link" onClick={() => setOpenForm(openForm === `${a.id}-hot` ? null : `${a.id}-hot`)}>
                            {a.hotEvalDate ? "Modifier éval. à chaud" : "Évaluation à chaud"}
                          </button>
                          <button type="button" className="btn-link" onClick={() => setOpenForm(openForm === `${a.id}-cold` ? null : `${a.id}-cold`)}>
                            {a.coldEvalDate ? "Modifier éval. à froid" : "Évaluation à froid"}
                          </button>
                        </div>
                      )}
                      {openForm === `${a.id}-hot` && (
                        <HotEvalForm attendee={a} onSubmit={(payload) => submitHotEval(a.id, payload)} onCancel={() => setOpenForm(null)} />
                      )}
                      {openForm === `${a.id}-cold` && (
                        <ColdEvalForm attendee={a} onSubmit={(payload) => submitColdEval(a.id, payload)} onCancel={() => setOpenForm(null)} />
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}
