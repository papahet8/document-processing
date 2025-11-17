import { Routes, Route, Link } from "react-router-dom";
import Upload from "./pages/Upload";
import Documents from "./pages/Documents";
import DocumentDetail from "./pages/DocumentDetail";
import Dashboard from "./pages/Dashboard";


export default function App() {
  return (
    <div style={{ padding: 20 }}>
      <nav
        style={{
          display: "flex",
          justifyContent: "flex-end", 
          gap: 20,
          marginBottom: 20,
          paddingRight: 30, 
        }}
      >
        <Link
          to="/"
          style={{
            color: "#fff",
            textDecoration: "none",
            fontWeight: 500,
            padding: "6px 10px",
          }}
          onMouseEnter={(e) => (e.target.style.color = "#0af")}
          onMouseLeave={(e) => (e.target.style.color = "#fff")}
        >
          Dashboard
        </Link>
        <Link
          to="/upload"
          style={{
            color: "#fff",
            textDecoration: "none",
            fontWeight: 500,
            padding: "6px 10px",
          }}
          onMouseEnter={(e) => (e.target.style.color = "#0af")}
          onMouseLeave={(e) => (e.target.style.color = "#fff")}
        >
          Upload
        </Link>
        <Link
          to="/documents"
          style={{
            color: "#fff",
            textDecoration: "none",
            fontWeight: 500,
            padding: "6px 10px",
          }}
          onMouseEnter={(e) => (e.target.style.color = "#0af")}
          onMouseLeave={(e) => (e.target.style.color = "#fff")}
        >
          Documents
        </Link>
      </nav>


      <Routes>
        {/* <Route path="/" element={<Upload />} /> */}
        <Route path="/upload" element={<Upload />} />
        <Route path="/documents" element={<Documents />} />
        <Route path="/documents/:id" element={<DocumentDetail />} />
        <Route path="/" element={<Dashboard />} />

      </Routes>
    </div>
  );
}
