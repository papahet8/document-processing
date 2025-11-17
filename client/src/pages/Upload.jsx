import { useState } from "react";
import { useNavigate } from "react-router-dom";
import FileDropzone from "../components/FileDropzone";
import { uploadFile } from "../api/documents";
import ImageOcrToggle from "../components/ImageOcrToggle";

export default function Upload() {
  const [status, setStatus] = useState("");
  const [file, setFile] = useState(null);
  const navigate = useNavigate();

  const allowedTypes = [
    "application/pdf",
    "image/png",
    "image/jpeg",
    "image/jpg",
    "image/webp",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  ];

  const MAX_SIZE = 5 * 1024 * 1024;

  const handleSelect = async (f) => {

    if (!f) {
      setStatus("No file selected");
      return;
    }

    if (!allowedTypes.includes(f.type)) {
      setStatus("Unsupported file type. Only PDF, images, DOC, DOCX allowed.");
      return;
    }

    if (f.size > MAX_SIZE) {
      setStatus("File too large. Max allowed size is 5 MB.");
      return;
    }


    setFile(f);

    try {
      setStatus("Uploading…");

      const res = await uploadFile(f);
      const newDocId = res.data?._id;

      setStatus("Upload successful");

      if (newDocId && !f.type.startsWith("image/")) {
        setTimeout(() => {
          navigate(`/documents/${newDocId}`);
        }, 800);
      }
      
    } catch (err) {
      console.error("Upload failed:", err);
      setStatus("Error uploading file");
    }
  };

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "calc(100vh - 60px)",
        color: "#fff",
      }}
    >
      <h2 style={{ textAlign: "center", marginBottom: 20 }}>Upload Document</h2>

      <FileDropzone onFileSelect={handleSelect} />

      <p style={{ marginTop: 10, color: "#f55" }}>{status}</p>

      {file && file.type.startsWith("image/") && (
        <ImageOcrToggle file={file} />
      )}
    </div>
  );
}
