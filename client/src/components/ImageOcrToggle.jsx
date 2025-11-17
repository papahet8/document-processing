import { useState } from "react";
import Tesseract from "tesseract.js";

export default function ImageOcrToggle({ file, onDone }) {
  const [running, setRunning] = useState(false);
  const [text, setText] = useState("");

  const runOcr = async () => {
    if (!file || !file.type.startsWith("image/")) return;
    setRunning(true);
    try {
      const { data } = await Tesseract.recognize(file, "eng");
      setText(data.text || "");
      onDone?.(data.text || "");
    } finally {
      setRunning(false);
    }
  };

  return (
    <div
      style={{
        marginTop: 20,
        display: "flex",
        flexDirection: "column",
        alignItems: "center", 
        justifyContent: "center",
        textAlign: "center",
      }}
    >
      <button
        onClick={runOcr}
        disabled={running || !file || !file.type.startsWith("image/")}
        style={{
          background: "#1a1a1a",
          color: "#fff",
          border: "1px solid #333",
          borderRadius: "8px",
          padding: "10px 20px",
          cursor: running ? "not-allowed" : "pointer",
          transition: "0.2s",
        }}
      >
        {running ? "OCR…" : "Run Client OCR (image)"}
      </button>

      {text && (
        <pre
          style={{
            whiteSpace: "pre-wrap",
            marginTop: "15px",
            background: "#111",
            color: "#0f0",
            padding: "10px",
            borderRadius: "8px",
            width: "90%",
            maxWidth: "600px",
            textAlign: "left",
          }}
        >
          {text}
        </pre>
      )}
    </div>
  );
}
