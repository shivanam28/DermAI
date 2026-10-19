import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import * as api from "../api/client.js";
import ErrorBanner from "../components/ErrorBanner.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import { formatBytes, formatDate } from "../utils/format.js";

// The image endpoint needs the login token, so a plain <img src> cannot call it. We download the bytes
// with the token and show them through a temporary local URL.
function StoredImage({ caseId, image }) {
  const [url, setUrl] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    let objectUrl = null;
    api
      .fetchImageBlob(caseId, image.image_id)
      .then((blob) => {
        if (cancelled) return;
        objectUrl = URL.createObjectURL(blob);
        setUrl(objectUrl);
      })
      .catch((err) => !cancelled && setError(err));
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [caseId, image.image_id]);

  return (
    <div className="case-image">
      {url && <img src={url} alt="Uploaded skin image" />}
      {!url && !error && <p className="muted">Loading image...</p>}
      <ErrorBanner error={error} title="Could not load the image." />
    </div>
  );
}

export default function CaseDetailPage() {
  const { caseId } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setError(null);
    setData(null);
    try {
      setData(await api.getCase(caseId));
    } catch (err) {
      setError(err);
    }
  }, [caseId]);

  useEffect(() => {
    load();
  }, [load]);

  if (error) {
    return (
      <section className="card">
        <h1>{error.status === 404 ? "Case not found" : "Could not load the case"}</h1>
        <ErrorBanner error={error} />
        <div className="row">
          {error.status !== 404 && (
            <button type="button" className="btn" onClick={load}>
              Try again
            </button>
          )}
          <Link to="/cases" className="btn btn-secondary">
            Back to my cases
          </Link>
        </div>
      </section>
    );
  }
  if (!data) return <p className="muted">Loading case...</p>;

  return (
    <section>
      <div className="page-head">
        <h1>Case</h1>
        <Link to="/cases" className="btn btn-secondary">
          Back to my cases
        </Link>
      </div>
      <div className="card">
        <dl className="facts">
          <dt>Case ID</dt>
          <dd className="mono">{data.case_id}</dd>
          <dt>Status</dt>
          <dd>
            <StatusBadge status={data.status} />
          </dd>
          <dt>Created</dt>
          <dd>{formatDate(data.created_at)}</dd>
        </dl>
        <div className="banner banner-info">No analysis has been run for this case. AI analysis is not available in this version.</div>
      </div>
      {data.images.length === 0 && <p className="muted">This case has no image yet.</p>}
      {data.images.map((image) => (
        <div className="card" key={image.image_id}>
          <StoredImage caseId={data.case_id} image={image} />
          <dl className="facts">
            <dt>File name</dt>
            <dd>{image.original_filename || "-"}</dd>
            <dt>Type and size</dt>
            <dd>
              {image.content_type}, {image.width} x {image.height} px, {formatBytes(image.size_bytes)}
            </dd>
            <dt>Stored file present</dt>
            <dd>{image.stored_file_present ? "Yes" : "No: the record exists but the file is missing"}</dd>
            <dt>SHA-256</dt>
            <dd className="mono small" title={image.sha256}>
              {image.sha256}
            </dd>
            <dt>Uploaded</dt>
            <dd>{formatDate(image.created_at)}</dd>
          </dl>
        </div>
      ))}
    </section>
  );
}
