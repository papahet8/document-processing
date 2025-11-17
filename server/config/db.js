const mongoose = require("mongoose");

function connectDB() {
  const uri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/docsys";

  mongoose.connect(uri)
    .then(() => console.log("✅ MongoDB connected"))
    .catch(err => console.error("MongoDB error:", err));
}

module.exports = connectDB;
