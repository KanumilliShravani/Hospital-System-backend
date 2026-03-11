const pool = require("../db");

// GET /api/dashboard/stats
exports.getDashboardStats = async (req, res) => {
  try {
    const doctors = await pool.query("SELECT COUNT(*) FROM doctors");
    const patients = await pool.query("SELECT COUNT(*) FROM patients");

    const todayAppointments = await pool.query(`
      SELECT COUNT(*) FROM appointments
      WHERE DATE(appointment_date) = CURRENT_DATE
    `);

    const pendingAppointments = await pool.query(`
      SELECT COUNT(*) FROM appointments
      WHERE status = 'scheduled'
    `);

    res.json({
      doctors: Number(doctors.rows[0].count),
      patients: Number(patients.rows[0].count),
      todayAppointments: Number(todayAppointments.rows[0].count),
      pendingAppointments: Number(pendingAppointments.rows[0].count),
    });
  } catch (err) {
    console.error("Dashboard stats error:", err);
    res.status(500).json({ message: "Failed to load dashboard stats" });
  }
};
