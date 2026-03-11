const express = require('express')
const router = express.Router()
const {getAppointments,addAppointment,cancelAppointment,
    updateAppointements} = require('../controllers/appointmentController')

const authMiddleware = require('../middlewares/authMiddleware')
const allowRoles = require('../middlewares/rolesMiddleware')


router.post('/',authMiddleware,allowRoles("admin", "receptionist", "patient"),addAppointment)

router.get('/',authMiddleware,allowRoles("admin", "receptionist", "doctor", "patient"),getAppointments)

router.put('/:id',authMiddleware,allowRoles("admin", "receptionist",  "patient"),updateAppointements)

router.delete('/:id',authMiddleware,allowRoles("admin", "receptionist", "patient"),cancelAppointment)

module.exports = router

