const pool = require('../db')
const jwt = require('jsonwebtoken')
const bcrypt = require('bcrypt')
require('dotenv').config()

exports.register = async(req,res) => {
  const {name,email,password,role} = req.body
 
  try{
    if (!name || !email || !password || !role){
        return res.status(400).json({message: "All fields are required!!"})
    }
    const isUserExists = await pool.query(
        "SELECT * FROM users WHERE email = $1",[email]
    )
    if (isUserExists.rows.length >0){
         return res.status(400).json({ message: "Email already registered. Please Login to Continue.." });
    }
     const hashedPassword = await bcrypt.hash(password,10)
     const result = await pool.query(
    "INSERT INTO users (name,email,password,role) VALUES($1,$2,$3,$4) RETURNING id,email,role",
    [name,email,hashedPassword,role]
  )
  const userId = result.rows[0].id 
   return res.status(201).json({message: "User Registred Successfully!!"})

  }catch(err){
     console.error("Register Error:", err);
     res.status(500).json({ message: "Server error", error: err.message });
  }
  
}

exports.login = async (req,res) => {
 const {email,password} = req.body
 try{
     const result = await pool.query(
   "SELECT * FROM users WHERE email = $1",[email]
 )
 if (result.rows.length ===0){
    return res.status(401).json({message: "No User Found"})
 }
 const user = result.rows[0]
 const isPasswordMatched = await bcrypt.compare(password,user.password)
 if (!isPasswordMatched){
    return res.status(401).json({message: "Invalid Credentials!!"})
 }
 const token = jwt.sign(
    {id: user.id,role: user.role},
    process.env.JWT_SECRET,
    {expiresIn: "1d"}
 )
 res.status(200).json({token,role:user.role,userId:user.id})
 }catch(err){
    console.error("Register Error:", err);
     res.status(500).json({ message: "Server error", error: err.message });
 }
 
}