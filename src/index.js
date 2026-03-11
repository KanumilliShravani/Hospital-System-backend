const express = require("express");
const app = express();
const cors = require("cors");
const authRoutes = require("./routes/authRoutes");
const patientRoutes = require("./routes/patientRoutes");
const doctorRoutes = require("./routes/doctorRoutes");
const appointmentRoutes = require("./routes/appointmentRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");

require("dotenv").config();

app.use(express.json());
app.use(cors());

app.listen(process.env.PORT || 3000, "0.0.0.0", () =>
  console.log(`🚀 Server running on port ${process.env.PORT}`),
);

app.use("/api/auth/", authRoutes);

app.use("/api/patient", patientRoutes);

app.use("/api/doctor", doctorRoutes);

app.use("/api/appointment", appointmentRoutes);

app.use("/api/dashboard", dashboardRoutes);

module.exports = app;
