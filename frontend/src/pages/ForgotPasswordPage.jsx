import { useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../api/client";
import { Logo } from "../components/Logo";

export function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [devResetUrl, setDevResetUrl] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setMessage("");
    setDevResetUrl("");
    setSubmitting(true);
    try {
      const data = await apiRequest("/auth/forgot-password", { method: "POST", body: { email } });
      setMessage(data.message);
      if (data.devResetUrl) setDevResetUrl(data.devResetUrl);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="login-page">
      <form className="login-card" onSubmit={handleSubmit}>
        <div className="logo-lockup-vertical">
          <Logo size={52} />
          <h1>Menabilia</h1>
        </div>
        <p className="login-subtitle">Mot de passe oublié</p>

        <label>
          Email
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </label>

        {error && <p className="error-text">{error}</p>}
        {message && <p className="success-text">{message}</p>}
        {devResetUrl && (
          <p className="dev-hint">
            Lien de test (dev uniquement) :{" "}
            <Link to={devResetUrl.replace(window.location.origin, "")}>{devResetUrl}</Link>
          </p>
        )}

        <button className="btn-primary" type="submit" disabled={submitting}>
          {submitting ? "Envoi…" : "Envoyer le lien de réinitialisation"}
        </button>

        <div className="login-links">
          <Link to="/login">Retour à la connexion</Link>
        </div>
      </form>
    </div>
  );
}
