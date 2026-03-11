const express = require('express')
const router = express.Router()
const authMiddleWare = require('../middlewares/authMiddleware')
const allowRoles = require('../middlewares/rolesMiddleware')
const {addPatients,getPatients,getPatientById,deletePatient,updatePatients} = require('../controllers/patientController')

router.post('/',authMiddleWare,allowRoles("admin","receptionist"),addPatients)

router.get('/',authMiddleWare,allowRoles("admin", "receptionist", "doctor"),getPatients)
router.get('/:id',authMiddleWare,getPatientById)

router.put('/:id',authMiddleWare,allowRoles("admin", "receptionist"),updatePatients)

router.delete('/:id',authMiddleWare,allowRoles("admin"),deletePatient)

module.exports = router