import { useState, useEffect } from "react";
import axios from "axios";
import { useParams } from "react-router-dom";

const API = import.meta.env.VITE_API_BASE_URL;

export default function Extraction() {
  const { id } = useParams();
  const [text, setText] = useState("");

  useEffect(() => {
    axios.get(`${API}/extraction/${id}`).then(res => {
      setText(res.data.text || "No text found");
    });
  }, [id]);

  return (
    <div>
      <h2>Extracted Text</h2>
      <pre>{text}</pre>
    </div>
  );
}
