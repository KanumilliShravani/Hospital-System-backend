 const pool = require("../db");


exports.addDoctor = async (req, res) => {
  try {
    const {specialization, experience, fee, availability,name,email} = req.body;
     
    if ( !specialization || !fee || !name) {
      return res.status(400).json({ message: "All fields are required!!" });
    }
    const user_id = req.user.id
   

    // Prevent duplicate doctor entry
    const exists = await pool.query(
      "SELECT email FROM doctors WHERE email = $1 ",
     [email]
    );

    if (exists.rows.length > 0) {
      return res.status(409).json({ message: "Doctor already exists" });
    }

    const result = await pool.query(
      `INSERT INTO doctors 
       (name, specialization, experience, fee, availability,user_id,email)
       VALUES ($1,$2,$3,$4,$5,$6,$7)
       RETURNING *`,
      [name, specialization, experience, fee, availability,user_id,email]
    );

    res.status(201).json({
      message: "Doctor added successfully!!",
      doctor: result.rows[0],
    });
  } catch (err) {
    console.log("Server Error: ",err)
    res.status(500).json({ message: "Server error" });
  }
};

//GET
exports.getDoctors = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT d.*, d.name, d.email 
       FROM doctors d
       JOIN users u ON d.user_id = u.id`
    );

    res.json(result.rows);
  } catch {
    res.status(500).json({ message: "Server error" });
  }
};


exports.getDoctorById = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `SELECT d.*, d.name,d.email
       FROM doctors d
       JOIN users u ON d.user_id = u.id
       WHERE d.id=$1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Doctor not found" });
    }

    res.json(result.rows[0]);
  } catch {
    res.status(500).json({ message: "Server error" });
  }
};


exports.updateDoctor = async (req, res) => {
  try {
    const { id } = req.params;
    const { specialization, experience, fee, availability } = req.body;

    // Check ownership if role is doctor
    if (req.user.role === "doctor") {
      const ownerCheck = await pool.query(
        "SELECT user_id FROM doctors WHERE id=$1",
        [id]
      );

      if (
        ownerCheck.rows.length === 0 ||
        ownerCheck.rows[0].user_id !== req.user.id
      ) {
        return res.status(403).json({ message: "Access denied" });
      }
    }

    const result = await pool.query(
      `UPDATE doctors
       SET specialization=$1, experience=$2, fee=$3, availability=$4
       WHERE id=$5
       RETURNING *`,
      [specialization, experience, fee, availability, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Doctor not found" });
    }

    res.json({
      message: "Doctor profile updated",
      doctor: result.rows[0],
    });
  } catch {
    res.status(500).json({ message: "Server error" });
  }
};


exports.deleteDoctor = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      "DELETE FROM doctors WHERE id=$1 RETURNING *",
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Doctor not found" });
    }

    res.json({ message: "Doctor removed successfully" });
  } catch {
    res.status(500).json({ message: "Server error" });
  }
};
