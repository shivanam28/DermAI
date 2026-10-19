import { useState } from "react";
import { Link } from "react-router-dom";
import * as api from "../api/client.js";
import ErrorBanner from "../components/ErrorBanner.jsx";
import ImageUploader from "../components/ImageUploader.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import { formatBytes } from "../utils/format.js";

// Two real API calls: create an (empty) case, then upload the image into it.
// Nothing here is simulated: the success panel shows only what the server returned.
export default function NewCasePage() {
  const [file, setFile] = useState(null);
  const [phase, setPhase] = useState("idle"); // idle | submitting | success | error
  const [error, setError] = useState(null);
  const [caseId, setCaseId] = useState(null); // remembered so a retry reuses the case instead of creating another
  const [result, setResult] = useState(null);

  async function handleSubmit(event) {
    event.preventDefault();
    if (!file || phase === "submitting") return;
    setPhase("submitting");
    setError(null);
    try {
      let id = caseId;
      if (!id) {
        const created = await api.createCase();
        id = created.case_id;
        setCaseId(id);
      }
      setResult(await api.uploadImage(id, file));
      setPhase("success");
    } catch (err) {
      setError(err);
      setPhase("error");
    }
  }

  function startOver() {
    setFile(null);
    setPhase("idle");
    setError(null);
    setCaseId(null);
    setResult(null);
  }

  if (phase === "success" && result) {
    return (
      <section className="card">
        <h1>Image uploaded</h1>
        <div className="banner banner-success" role="status">
          {result.message}
        </div>
        <dl className="facts">
          <dt>Case ID</dt>
          <dd className="mono">{result.case_id}</dd>
          <dt>Status</dt>
          <dd>
            <StatusBadge status={result.case_status} />
          </dd>
          <dt>Image</dt>
          <dd>
            {result.image.width} x {result.image.height} px, {formatBytes(result.image.size_bytes)}, {result.image.content_type}
          </dd>
        </dl>
        <div className="row">
          <Link to={`/cases/${result.case_id}`} className="btn">
            View case
          </Link>
          <button type="button" className="btn btn-secondary" onClick={startOver}>
            Upload another
          </button>
        </div>
      </section>
    );
  }

  const busy = phase === "submitting";
  return (
    <section className="card">
      <h1>New case</h1>
      <p className="muted">Choose a clear, well-lit photo of the skin area. The original file is stored unchanged.</p>
      <form onSubmit={handleSubmit}>
        <ImageUploader file={file} onChange={setFile} disabled={busy} />
        <ErrorBanner error={error} title="Upload failed." />
        {error && caseId && (
          <p className="muted">A case was created but the image was not saved. Retrying will reuse that case.</p>
        )}
        <button type="submit" className="btn" disabled={!file || busy}>
          {busy ? "Uploading..." : error ? "Retry upload" : "Create case and upload"}
        </button>
      </form>
    </section>
  );
}
