import { useEffect, useState } from "react";
import axios from "axios";
import { io } from "socket.io-client";
import { PieChart, Pie, Tooltip, Legend, Cell } from "recharts";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { useNavigate } from "react-router-dom";


const API = import.meta.env.VITE_API_BASE_URL;

export default function Dashboard() {
    const [stats, setStats] = useState(null);
    const [docs, setDocs] = useState([]);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [limit, setLimit] = useState(10);
    const [search, setSearch] = useState("");
    const [sortBy, setSortBy] = useState("createdAt");
    const [order, setOrder] = useState("desc");
    const navigate = useNavigate();


    const fetchStats = async () => {
        const res = await axios.get(`${API}/stats`);
        setStats(res.data);
    };

    const fetchDocuments = async (
        pageNum = page,
        pageLimit = limit,
        searchTerm = search,
        sortField = sortBy,
        sortOrder = order
    ) => {
        const res = await axios.get(
            `${API}/stats/documents?page=${pageNum}&limit=${pageLimit}&search=${searchTerm}&sortBy=${sortField}&order=${sortOrder}`
        );
        setDocs(res.data.results);
        setPage(res.data.page);
        setTotalPages(res.data.totalPages);
    };

    useEffect(() => {
        fetchStats();
        fetchDocuments();
        const socket = io(API);
        socket.on("documentChange", () => {
            fetchStats();
            fetchDocuments(page, limit);
        });
        return () => socket.disconnect();
    }, []);

    if (!stats) return <p>Loading dashboard...</p>;

    const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#8884d8"];

    const handleSort = (field) => {
        const newOrder = sortBy === field && order === "asc" ? "desc" : "asc";
        setSortBy(field);
        setOrder(newOrder);
        fetchDocuments(1, limit, search, field, newOrder);
    };

    return (
        <div style={{ color: "#fff" }}>

            <div
                style={{
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    marginTop: "2rem",
                }}
            >
                <div style={{ display: "flex", gap: "1rem", marginBottom: "1rem" }}>
                    <div style={{ background: "#222", padding: 20, borderRadius: 8 }}>
                        <h3>Total Documents</h3>
                        <p>{stats.totals.documents}</p>
                    </div>
                    <div style={{ background: "#222", padding: 20, borderRadius: 8 }}>
                        <h3>Extracted</h3>
                        <p>{stats.totals.extracted}</p>
                    </div>
                    <div style={{ background: "#222", padding: 20, borderRadius: 8 }}>
                        <h3>Classified</h3>
                        <p>{stats.totals.classified}</p>
                    </div>
                </div>
            </div>
            <div
                style={{
                    display: "flex",
                    justifyContent: "center", 
                    alignItems: "center", 
                    marginTop: "2rem",
                }}
            >
                <div
                    style={{
                        background: "#111",
                        padding: 20,
                        borderRadius: 8,
                        display: "inline-block",
                        textAlign: "center",
                        boxShadow: "0 0 10px rgba(0,0,0,0.3)",
                    }}
                >
                    <h2 style={{ marginBottom: 10 }}>Classification Breakdown</h2>
                    <PieChart width={600} height={500}>
                        <Pie
                            data={stats.classificationCounts}
                            dataKey="count"
                            nameKey="label"
                            cx="50%"
                            cy="50%"
                            outerRadius={150}
                            fill="#8884d8"
                            label={(entry) => entry.label}
                        >
                            {stats.classificationCounts.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Pie>
                        <Tooltip
                            formatter={(value, name, props) => [`${value}`, props.payload.label]}
                        />
                        <Legend />
                    </PieChart>
                </div>
            </div>

            <div style={{ marginTop: 30 }}>
                <h3>Recent Documents</h3>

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

                    <div style={{ display: "flex", gap: 10 }}>
                        <button
                            onClick={() => {
                                const blob = new Blob([JSON.stringify(docs, null, 2)], {
                                    type: "application/json",
                                });
                                const link = document.createElement("a");
                                link.href = URL.createObjectURL(blob);
                                link.download = "documents.json";
                                link.click();
                            }}
                            style={exportBtn}
                        >
                            Export JSON
                        </button>

                        <button
                            onClick={() => {
                                const headers = ["Name", "Type", "Uploaded"];
                                const rows = docs.map((d) => [
                                    d.originalName,
                                    d.mimeType,
                                    new Date(d.createdAt).toLocaleString(),
                                ]);
                                const csvContent =
                                    [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
                                const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
                                const link = document.createElement("a");
                                link.href = URL.createObjectURL(blob);
                                link.download = "documents.csv";
                                link.click();
                            }}
                            style={exportBtn}
                        >
                            Export CSV
                        </button>

                        <button
                            onClick={() => {
                                const docPdf = new jsPDF();
                                docPdf.text("Documents Report", 14, 15);
                                const tableColumn = ["Name", "Type", "Uploaded"];
                                const tableRows = docs.map((d) => [
                                    d.originalName,
                                    d.mimeType,
                                    new Date(d.createdAt).toLocaleString(),
                                ]);
                                autoTable(docPdf, {
                                    head: [tableColumn],
                                    body: tableRows,
                                    startY: 20,
                                    styles: { fontSize: 7, cellPadding: 1 },
                                });
                                docPdf.save("documents-report.pdf");
                            }}
                            style={exportBtn}
                        >
                            Export PDF
                        </button>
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
                                        <td
                                            style={{
                                                overflow: "hidden",
                                                textOverflow: "ellipsis",
                                                whiteSpace: "nowrap",
                                            }}
                                            title={d.mimeType}
                                        >
                                            {d.mimeType}
                                        </td>
                                        <td>{new Date(d.createdAt).toLocaleString()}</td>
                                    </tr>
                                ))
                            ) : (
                                
                                [...Array(5)].map((_, i) => (
                                    <tr key={i}>
                                        <td colSpan="3" style={{ textAlign: "center", padding: 10, opacity: 0.3 }}>
                                            No documents
                                        </td>
                                    </tr>
                                ))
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
                    <button
                        onClick={() => fetchDocuments(1)}
                        disabled={page === 1}
                        style={buttonStyle}
                    >
                        ⏮ First
                    </button>
                    <button
                        onClick={() => fetchDocuments(page - 1)}
                        disabled={page === 1}
                        style={buttonStyle}
                    >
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

const buttonStyle = {
    padding: "6px 10px",
    background: "#333",
    color: "#fff",
    border: "none",
    borderRadius: 4,
    cursor: "pointer",
};

const exportBtn = {
    padding: "6px 12px",
    background: "#444",
    color: "#fff",
    border: "none",
    borderRadius: 4,
    cursor: "pointer",
};