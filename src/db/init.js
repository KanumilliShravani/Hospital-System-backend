const fs = require('fs')
const path = require('path')
const pool = require('./index')

const initDB = async() => {
  try{
    const sql = fs.readFileSync(path.join(__dirname,'schema.sql')).toString()
    await pool.query(sql)
     console.log("✅ Database tables created");
    process.exit();
  }catch(err){
    console.error("❌ Error creating tables", err);
    process.exit(1);
  }

}
initDB()