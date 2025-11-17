import { useCallback } from "react";

export default function FileDropzone({ onFileSelect }) {
  const handleDrop = useCallback(
    (e) => {
      e.preventDefault();
      const file = e.dataTransfer.files[0];
      if (file) onFileSelect(file);
    },
    [onFileSelect]
  );

  const handleFileInput = (e) => {
    const file = e.target.files[0];
    if (file) onFileSelect(file);
  };

  return (
    <div
      onDrop={handleDrop}
      onDragOver={(e) => e.preventDefault()}
      style={{
        border: "2px dashed gray",
        padding: "80px 20px", 
        textAlign: "center",
        borderRadius: "12px",
        width: "100%",
        maxWidth: "600px",
        margin: "0 auto", 
        background: "#111",
        color: "#ccc",
        transition: "0.2s",
      }}
    >
      <p style={{ marginBottom: "10px", fontSize: "1.1rem" }}>
        Drag & Drop your file here
      </p>
      <p style={{ margin: "10px 0" }}>or</p>

      <label
        style={{
          display: "inline-block",
          background: "#333",
          color: "#fff",
          padding: "8px 16px",
          borderRadius: "6px",
          cursor: "pointer",
          transition: "background 0.2s",
        }}
      >
        Browse File
        <input
          type="file"
          onChange={handleFileInput}
          style={{ display: "none" }}
        />
      </label>
    </div>
  );
}
