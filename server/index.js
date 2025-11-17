// const express = require("express");
// const cors = require("cors");
// const helmet = require("helmet");
// const morgan = require("morgan");
// const connectDB = require("./config/db");
// const classificationRoutes = require("./routes/classificationRoutes");
// const analysisRoutes = require("./routes/analysisRoutes");
// const statsRoutes = require("./routes/statsRoutes");

// require("dotenv").config();

// const app = express();

// app.use(cors());
// app.use(helmet());
// app.use(morgan("dev"));
// app.use(express.json());

// connectDB();

// // Routes
// app.use("/api/documents", require("./routes/documentRoutes"));
// app.use("/api/extraction", require("./routes/extractionRoutes"));
// app.use("/api/classify", classificationRoutes);
// app.use("/api/analyze", analysisRoutes);
// app.use("/api/stats", statsRoutes);

// app.get("/healthz", (req, res) => res.json({ status: "ok" }));

// const port = process.env.PORT || 4000;
// app.listen(port, () => console.log(`Server running on http://localhost:${port}`));
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const http = require("http");
const { Server } = require("socket.io");
const connectDB = require("./config/db");
const apiLimiter = require('./middlewares/rateLimiter');
const swaggerUi = require('swagger-ui-express');
const YAML = require('yamljs');
const errorHandler = require("./middlewares/errorHandler");


const classificationRoutes = require("./routes/classificationRoutes");
const analysisRoutes = require("./routes/analysisRoutes");
const statsRoutes = require("./routes/statsRoutes");
const documentRoutes = require("./routes/documentRoutes");
const extractionRoutes = require("./routes/extractionRoutes");
const swaggerSpec = YAML.load('./docs/openapi.yaml');

require("dotenv").config();

const app = express();

app.use(cors());
app.use(helmet());
app.use(morgan("dev"));
app.use(express.json());
app.use('/api/', apiLimiter);
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.use(errorHandler);

connectDB();

const server = http.createServer(app);
const io = new Server(server, {
    cors: { origin: "*" },
});

global.io = io;

io.on("connection", (socket) => {
    console.log("📡 Client connected:", socket.id);
    socket.on("disconnect", () => console.log("❌ Client disconnected:", socket.id));
});


app.use("/api/documents", (req, res, next) => {
    res.on("finish", () => {
        // Notify only on successful POST upload
        if (req.method === "POST" && res.statusCode === 201) {
            io.emit("documentChange", { type: "upload", path: req.originalUrl });
            console.log("📤 Emitted: documentChange (upload)");
        }
    });
    next();
}, documentRoutes);

app.use("/api/extraction", (req, res, next) => {
    res.on("finish", () => {
        if (req.method === "POST" && res.statusCode === 200) {
            io.emit("documentChange", { type: "extraction", path: req.originalUrl });
            console.log("📤 Emitted: documentChange (extraction)");
        }
    });
    next();
}, extractionRoutes);

app.use("/api/classify", (req, res, next) => {
    res.on("finish", () => {
        if (req.method === "POST" && res.statusCode === 200) {
            io.emit("documentChange", { type: "classification", path: req.originalUrl });
            console.log("📤 Emitted: documentChange (classification)");
        }
    });
    next();
}, classificationRoutes);

app.use("/api/analyze", (req, res, next) => {
    res.on("finish", () => {
        if (req.method === "POST" && res.statusCode === 200) {
            io.emit("documentChange", { type: "analysis", path: req.originalUrl });
            console.log("📤 Emitted: documentChange (analysis)");
        }
    });
    next();
}, analysisRoutes);

app.use("/api/stats", statsRoutes);

app.get("/healthz", (req, res) => res.json({ status: "ok" }));

const port = process.env.PORT || 4000;
server.listen(port, () => console.log(`🚀 Server running on http://localhost:${port}`));

