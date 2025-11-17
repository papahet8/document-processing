import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const API = import.meta.env.VITE_API_BASE_URL;

export default function Documents() {
  const [docs, setDocs] = useState([]);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("createdAt");
  const [order, setOrder] = useState("desc");
  const navigate = useNavigate();

  const fetchDocuments = async (
    pageNum = page,
    pageLimit = limit,
    searchTerm = search,
    sortField = sortBy,
    sortOrder = order
  ) => {
    try {
      const res = await axios.get(
        `${API}/documents/getDocumentsPaginated?page=${pageNum}&limit=${pageLimit}&search=${searchTerm}&sortBy=${sortField}&order=${sortOrder}`
      );

      setDocs(res.data.results || res.data.data || []);
      setPage(res.data.page || 1);
      setTotalPages(res.data.totalPages || 1);
    } catch (err) {
      console.error("Error fetching documents:", err);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, [sortBy, order]);

  const handleSort = (field) => {
    const newOrder = sortBy === field && order === "asc" ? "desc" : "asc";
    setSortBy(field);
    setOrder(newOrder);
    fetchDocuments(1, limit, search, field, newOrder);
  };

  const buttonStyle = {
    padding: "6px 10px",
    background: "#333",
    color: "#fff",
    border: "none",
    borderRadius: 4,
    cursor: "pointer",
  };

  return (
    <div
      style={{
        color: "#fff",
        minHeight: "calc(100vh - 60px)",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        // background: "#000",
        padding: "20px 20px",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "1000px",
          borderRadius: 12,
          padding: "20px 30px",
          boxShadow: "0 0 10px rgba(255,255,255,0.1)",
        }}
      >
        <h2 style={{ textAlign: "center", marginBottom: 20 }}> All Documents</h2>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 10,
          }}
        >
          <div style={{ display: "flex", gap: 10 }}>
            <input
              type="text"
              placeholder="Search by name..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                fetchDocuments(1, limit, e.target.value);
              }}
              style={{
                padding: 6,
                borderRadius: 4,
                border: "1px solid #555",
                background: "#111",
                color: "#fff",
              }}
            />
            <select
              value={limit}
              onChange={(e) => {
                const val = parseInt(e.target.value);
                setLimit(val);
                fetchDocuments(1, val, search);
              }}
              style={{
                padding: 6,
                background: "#111",
                color: "#fff",
                borderRadius: 4,
                border: "1px solid #555",
              }}
            >
              <option value={5}>5</option>
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
            </select>
          </div>

          
        </div>

        <div
          style={{
            width: "100%",
            background: "#222",
            borderRadius: 8,
            overflow: "auto",
            maxHeight: "400px",
            minHeight: "400px",
          }}
        >
          <table
            style={{
              width: "100%",
              tableLayout: "fixed",
              borderCollapse: "collapse",
              color: "#fff",
            }}
          >
            <thead
              style={{
                background: "#111",
                position: "sticky",
                top: 0,
                zIndex: 2,
              }}
            >
              <tr>
                <th
                  style={{
                    width: "45%",
                    padding: 8,
                    textAlign: "left",
                    cursor: "pointer",
                  }}
                  onClick={() => handleSort("originalName")}
                >
                  Name {sortBy === "originalName" ? (order === "asc" ? "↑" : "↓") : ""}
                </th>
                <th
                  style={{
                    width: "30%",
                    textAlign: "left",
                    cursor: "pointer",
                  }}
                  onClick={() => handleSort("mimeType")}
                >
                  Type {sortBy === "mimeType" ? (order === "asc" ? "↑" : "↓") : ""}
                </th>
                <th
                  style={{
                    width: "25%",
                    textAlign: "left",
                    cursor: "pointer",
                  }}
                  onClick={() => handleSort("createdAt")}
                >
                  Uploaded {sortBy === "createdAt" ? (order === "asc" ? "↑" : "↓") : ""}
                </th>
              </tr>
            </thead>
            <tbody>
              {docs?.length > 0 ? (
                docs.map((d) => (
                  <tr
                    key={d._id}
                    onClick={() => navigate(`/documents/${d._id}`)}
                    style={{
                      cursor: "pointer",
                      transition: "background 0.2s",
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = "#333")}
                    onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                  >
                    <td
                      style={{
                        padding: 8,
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                      title={d.originalName}
                    >
                      {d.originalName}
                    </td>
                    <td>{d.mimeType}</td>
                    <td>{new Date(d.createdAt).toLocaleString()}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="3" style={{ textAlign: "center", padding: 10 }}>
                    No documents found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            gap: "0.5rem",
            marginTop: "1rem",
          }}
        >
          <button onClick={() => fetchDocuments(1)} disabled={page === 1} style={buttonStyle}>
            ⏮ First
          </button>
          <button onClick={() => fetchDocuments(page - 1)} disabled={page === 1} style={buttonStyle}>
            ◀ Prev
          </button>

          {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
            <button
              key={num}
              onClick={() => fetchDocuments(num)}
              style={{
                ...buttonStyle,
                background: num === page ? "#555" : "#333",
              }}
            >
              {num}
            </button>
          ))}

          <button
            onClick={() => fetchDocuments(page + 1)}
            disabled={page === totalPages}
            style={buttonStyle}
          >
            Next ▶
          </button>
          <button
            onClick={() => fetchDocuments(totalPages)}
            disabled={page === totalPages}
            style={buttonStyle}
          >
            Last ⏭
          </button>
        </div>
      </div>
    </div>
  );
}
