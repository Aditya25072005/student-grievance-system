const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dns = require("dns");
require("dotenv").config();

// Force DNS to Google
dns.setServers(["8.8.8.8", "8.8.4.4"]);

// Fix DNS resolution order for MongoDB Atlas on some networks
dns.setDefaultResultOrder("ipv4first");


const authRoutes = require("./routes/auth");
const grievanceRoutes = require("./routes/grievances");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Connect to MongoDB
mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => console.log("✅ Connected to MongoDB"))
  .catch((err) => console.error("❌ MongoDB connection error:", err));

// Routes
app.use("/api", authRoutes);
app.use("/api/grievances", grievanceRoutes);

// Root route
app.get("/", (req, res) => {
  res.json({ message: "Student Grievance Management System API" });
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
