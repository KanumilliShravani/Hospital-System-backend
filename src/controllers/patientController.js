const pool = require('../db')

exports.addPatients = async (req,res) => {
  const {name,age,gender,phone,address,blood_group} = req.body
  try{
    if (!name || !age || !gender || !phone || !address || !blood_group){
        return res.status(400).json({message: "All fields are required."})
    }
    const existing = await pool.query(
        "SELECT * FROM patients WHERE phone = $1",[phone]
    )
    if(existing.rows.length >0){
      return res.status(409).json({message: "Patient already registered with this phone number."})
    }
    const result = await pool.query(
        "INSERT INTO patients(name,age,gender,phone,address,blood_group) VALUES($1,$2,$3,$4,$5,$6) RETURNING *",
        [name,age,gender,phone,address,blood_group]
    )
    res.status(201).json({message: "Pateint Registered Successfully!!",patient: result.rows[0]})

  }catch(err){
    console.error("Server Error: ",err)
    res.status(500).json({ message: "Server error", error: err.message });
  }
}

exports.getPatients = async(req,res) => {
  try{
      let result;

    if (req.user.role === "doctor") {
      // Doctor sees only assigned patients (example logic)
      result = await pool.query(
        `SELECT p.* FROM patients p
         JOIN appointments a ON p.id = a.patient_id
         WHERE a.doctor_id = $1`,
        [req.user.id]
      );
    } else {
      // Admin & Receptionist see all
      result = await pool.query("SELECT * FROM patients ORDER BY created_at DESC");
    }
     
      return res.status(200).json({patients: result.rows})
  }catch(err){
    console.error("Server Error: ",err)
    res.status(500).json({message: "Server error",error:err.message})
  }
}


exports.updatePatients = async(req,res) => {
  try{
   const { id } = req.params;
    const { name, age, phone, address } = req.body;

    const result = await pool.query(
      `UPDATE patients
       SET name=$1, age=$2, phone=$3, address=$4
       WHERE id=$5
       RETURNING *`,
      [name, age, phone, address, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Patient not found" });
    }

    res.json({
      message: "Patient updated",
      patient: result.rows[0],
    });

  }catch(err){
    console.error("Server Error: ",err)
    res.status(500).json({message: "Server error",error:err.message})
  }
}


exports.getPatientById = async(req,res) => {
try {
    const { id } = req.params;

    const result = await pool.query(
      "SELECT * FROM patients WHERE id=$1",
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Patient not found" });
    }

    res.json(result.rows[0]);
  } catch {
    res.status(500).json({ message: "Server error" });
  }
}


exports.deletePatient = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      "DELETE FROM patients WHERE id=$1 RETURNING *",
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Patient not found" });
    }

    res.json({ message: "Patient deleted" });
  } catch {
    res.status(500).json({ message: "Server error" });
  }
};