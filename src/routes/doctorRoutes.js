const express = require('express')
const router = express.Router();
const {
  addDoctor,
  getDoctors,
  getDoctorById,
  updateDoctor,
  deleteDoctor,
} = require("../controllers/doctorController");
const authMiddleWare = require('../middlewares/authMiddleware')
const allowRoles = require('../middlewares/rolesMiddleware')


router.post('/',authMiddleWare,allowRoles("admin"),addDoctor)


router.get('/',authMiddleWare,getDoctors)

router.get('/:id',authMiddleWare,getDoctorById)

router.put('/:id',authMiddleWare,allowRoles("doctor","admin"),updateDoctor)

router.delete('/:id',authMiddleWare,allowRoles("admin"),deleteDoctor)

module.exports =  router