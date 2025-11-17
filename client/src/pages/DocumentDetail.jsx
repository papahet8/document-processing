import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";

const API = import.meta.env.VITE_API_BASE_URL;

export default function DocumentDetail() {
  const { id } = useParams();
  const [doc, setDoc] = useState(null);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [classifying, setClassifying] = useState(false);
  const [classification, setClassification] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [error, setError] = useState("");

  const showError = (msg) => {
    setError(msg);
    setTimeout(() => setError(""), 4000); 
  };

  useEffect(() => {
    axios
      .get(`${API}/documents`)
      .then((res) => {
        const found = res.data.find((d) => d._id === id);
        setDoc(found);
      })
      .catch(() => showError("Failed to load document details"));
  }, [id]);

  const handleExtract = async () => {
    setLoading(true);
    try {
      await axios.post(`${API}/extraction/${id}`);
      const res = await axios.get(`${API}/extraction/${id}`);
      setText(res.data.text);
    } catch {
      showError("Extraction failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleClassify = async () => {
    setClassifying(true);
    try {
      const res = await axios.post(`${API}/classify/${id}`);
      setClassification(res.data);
    } catch {
      showError("Classification failed.");
    } finally {
      setClassifying(false);
    }
  };

  const handleAnalyze = async () => {
    setAnalyzing(true);
    try {
      const res = await axios.post(`${API}/analyze/${id}`);
      setAnalysis(res.data);
    } catch {
      showError("Analysis failed.");
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "calc(100vh - 60px)",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        color: "#fff",
        padding: "40px 20px",
        boxSizing: "border-box",
        position: "relative",
      }}
    >
      {error && (
        <div
          style={{
            position: "fixed",
            top: 20,
            padding: "12px 20px",
            background: "#ff4444",
            color: "#fff",
            borderRadius: 8,
            fontSize: "0.95rem",
            boxShadow: "0 0 10px rgba(0,0,0,0.4)",
            zIndex: 999,
          }}
        >
          {error}
        </div>
      )}

      <div
        style={{
          maxWidth: "800px",
          width: "100%",
          textAlign: "center",
          background: "#111",
          padding: "30px",
          borderRadius: "12px",
          boxShadow: "0 0 10px rgba(255,255,255,0.1)",
        }}
      >
        <h2 style={{ marginBottom: "20px" }}>Document Detail</h2>

        {doc && (
          <p style={{ lineHeight: "1.6", color: "#ccc" }}>
            <strong>{doc.originalName}</strong>
            <br />
            Type: {doc.mimeType}
            <br />
            Uploaded: {new Date(doc.createdAt).toLocaleString()}
          </p>
        )}

        <div style={{ marginTop: 20, marginBottom: 20 }}>
          <button onClick={handleExtract} disabled={loading}>
            {loading ? "Extracting..." : "Extract Text"}
          </button>

          <button
            onClick={handleClassify}
            disabled={classifying}
            style={{ marginLeft: 10 }}
          >
            {classifying ? "Classifying..." : "Run Classification"}
          </button>

          <button
            onClick={handleAnalyze}
            disabled={analyzing}
            style={{ marginLeft: 10 }}
          >
            {analyzing ? "Analyzing..." : "Run Analysis"}
          </button>
        </div>

        {text && (
          <pre
            style={{
              marginTop: 20,
              background: "#222",
              padding: 15,
              borderRadius: 6,
              maxHeight: 300,
              overflowY: "auto",
              textAlign: "left",
              color: "#0f0",
            }}
          >
            {text}
          </pre>
        )}

        {classification && (
          <div
            style={{
              marginTop: 20,
              background: "#1a1a1a",
              padding: 15,
              borderRadius: 6,
              textAlign: "left",
              color: "#00ff88",
            }}
          >
            <h3>Classification Result</h3>
            <p>
              <strong>Label:</strong> {classification.label}
            </p>
            <p>
              <strong>Confidence:</strong>{" "}
              {(classification.confidence * 100).toFixed(1)}%
            </p>
            <p>
              <strong>Model:</strong> {classification.model}
            </p>
          </div>
        )}

        {analysis && (
          <div
            style={{
              marginTop: 20,
              background: "#1a1a1a",
              padding: 15,
              borderRadius: 6,
              textAlign: "left",
              color: "#0ff",
            }}
          >
            <h3>Analysis Result</h3>
            <h4>Entities</h4>
            <ul>
              {analysis.entities?.dates?.length > 0 && (
                <li>
                  <strong>Dates:</strong>{" "}
                  {analysis.entities.dates.map((d, i) => (
                    <span key={i}>{d.raw} </span>
                  ))}
                </li>
              )}
              {analysis.entities?.amounts?.length > 0 && (
                <li>
                  <strong>Amounts:</strong>{" "}
                  {analysis.entities.amounts.map((a, i) => (
                    <span key={i}>
                      {a.raw} ({a.currency}){" "}
                    </span>
                  ))}
                </li>
              )}
              {analysis.entities?.taxIds?.length > 0 && (
                <li>
                  <strong>Tax IDs:</strong>{" "}
                  {analysis.entities.taxIds.map((t, i) => (
                    <span key={i}>
                      {t.type}: {t.value}{" "}
                    </span>
                  ))}
                </li>
              )}
              {analysis.entities?.companies?.length > 0 && (
                <li>
                  <strong>Companies:</strong>{" "}
                  {analysis.entities.companies.map((c, i) => (
                    <span key={i}>{c.name} </span>
                  ))}
                </li>
              )}
            </ul>

            <h4>Compliance</h4>
            <ul>
              {analysis.compliance?.map((r, i) => (
                <li key={i}>
                  {r.passed ? "✅" : "❌"} {r.message}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
