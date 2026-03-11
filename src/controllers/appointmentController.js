const pool = require("../db");

exports.addAppointment = async (req, res) => {
  try {
    const { patient_id, doctor_id, appointment_date } = req.body;
    if (!patient_id || !doctor_id) {
      return res.status(400).json({ message: "All fields are required!!" });
    }

    //time
    if (new Date(appointment_date) <= new Date()) {
      return res
        .status(400)
        .json({ message: "Appointment date must be in future." });
    }
    //doctor availability
    const doctor = await pool.query(
      "SELECT availability from doctors WHERE id = $1",
      [doctor_id],
    );
    if (doctor.rows.length === 0) {
      return res.status(404).json({ message: "Doctor not Found." });
    }
    if (!doctor.rows[0].availability) {
      return res.status(400).json({ message: "Doctor is not available." });
    }

    const appointmentTime = new Date(appointment_date);
    const hour = appointmentTime.getHours();
    if (hour < 9 || hour > 17) {
      return res
        .status(400)
        .json({ message: "Appointments allowed only between 9 AM – 5 PM." });
    }
    //checking double booking
    const conflict = await pool.query(
      `SELECT id FROM appointments 
       WHERE doctor_id=$1 
       AND appointment_date=$2
       AND status='scheduled'`,
      [doctor_id, new Date(appointment_date)],
    );
    if (conflict.rows.length > 0) {
      return res
        .status(409)
        .json({ message: "Doctor already has an appointment at this time." });
    }
    // Check patient exists
    const patient = await pool.query("SELECT id FROM patients WHERE id=$1", [
      patient_id,
    ]);

    if (patient.rows.length === 0) {
      return res.status(404).json({ message: "Patient does not exist" });
    }
    //create
    const result = await pool.query(
      "INSERT INTO appointments (patient_id,doctor_id,appointment_date) VALUES($1,$2,$3)",
      [patient_id, doctor_id, new Date(appointment_date)],
    );
    res.status(201).json({
      message: "Appointment booked successfully",
      appointment: result.rows[0],
    });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
    console.log("Server Error: ", err);
  }
};

//GET
exports.getAppointments = async (req, res) => {
  try {
    let result;
    if (req.user.role === "doctor") {
      result = await pool.query(
        ` SELECT 
          a.id,
          a.appointment_date,
          a.status,
          d.id AS doctor_id,
          u1.name AS doctor_name,
          d.specialization,
          p.id AS patient_id,
          u2.name AS patient_name
        FROM appointments a
        JOIN doctors d ON a.doctor_id = d.id
        JOIN users u1 ON d.user_id = u1.id
        JOIN patients p ON a.patient_id = p.id
        JOIN users u2 ON p.user_id = u2.id
        WHERE d.user_id = $1
        ORDER BY a.appointment_date DESC`,
        [req.user.id],
      );
    } else if (req.user.role === "patient") {
      result = await pool.query(
        `
        SELECT 
          a.id,
          a.appointment_date,
          a.status,
          d.id AS doctor_id,
          u1.name AS doctor_name,
          d.specialization,
          p.id AS patient_id,
          u2.name AS patient_name
        FROM appointments a
        JOIN doctors d ON a.doctor_id = d.id
        JOIN users u1 ON d.user_id = u1.id
        JOIN patients p ON a.patient_id = p.id
        JOIN users u2 ON p.user_id = u2.id
        WHERE p.user_id = $1
        ORDER BY a.appointment_date DESC
      `,
        [req.user.id],
      );
    } else {
      result = await pool.query(
        `
        SELECT 
          a.id,
          a.appointment_date,
          a.status,
          d.name as doctor_name,
          p.name as patient_name
      FROM appointments as a INNER JOIN doctors as d ON 
      a.doctor_id = d.id 
      INNER JOIN patients as p ON a.patient_id = p.id
        ORDER BY a.appointment_date DESC
      `,
      );
    }
    res.status(200).json({ result: result.rows });
  } catch (err) {
    res.status(500).json({ message: "Server Error" });
    console.log("Server Error: ", err);
  }
};

//GET
exports.updateAppointements = async (req, res) => {
  try {
    const { id } = req.params;
    const { appointment_date, status } = req.body;
    const result = await pool.query(
      "SET appointment_time = COALESCE($1, appointment_date), status = COAlESCE(2$,status) WHERE id = $3 RETURNING *",
      [status, appointment_date, id],
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Appointment not found" });
    }

    res.json({
      message: "Appointment updated",
      appointment: result.rows[0],
    });
  } catch (err) {
    res.status(500).json({ message: "Server Error" });
    console.error("Server Error: ", err);
  }
};

//
exports.cancelAppointment = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `UPDATE appointments
       SET status='cancelled'
       WHERE id=$1
       RETURNING *`,
      [id],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Appointment not found" });
    }

    res.json({ message: "Appointment cancelled" });
  } catch {
    res.status(500).json({ message: "Server error" });
  }
};
