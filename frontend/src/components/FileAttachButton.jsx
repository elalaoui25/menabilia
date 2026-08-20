import { useRef, useState } from "react";
import { apiUpload, fileUrl } from "../api/client";
import { useAuth } from "../context/AuthContext";

export function FileAttachButton({ uploadUrl, fileName, currentFileName, label, onUploaded }) {
  const { token } = useAuth();
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function handleChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    setUploading(true);
    try {
      const data = await apiUpload(uploadUrl, { file, token });
      onUploaded(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  const url = fileUrl(currentFileName);

  return (
    <div className="file-attach">
      {url && (
        <a href={url} target="_blank" rel="noreferrer" className="file-attach-link">
          📎 {fileName || "Voir le fichier"}
        </a>
      )}
      <button type="button" className="btn-link" disabled={uploading} onClick={() => inputRef.current?.click()}>
        {uploading ? "Envoi…" : url ? "Remplacer le fichier" : label}
      </button>
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.jpg,.jpeg,.png"
        style={{ display: "none" }}
        onChange={handleChange}
      />
      {error && <p className="error-text">{error}</p>}
    </div>
  );
}
