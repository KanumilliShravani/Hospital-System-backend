const express = require("express");
const router = express.Router();
const { getDashboardStats } = require("../controllers/dashboardController");
const authMiddleWare = require("../middlewares/authMiddleware");

router.get("/", authMiddleWare, getDashboardStats);

module.exports = router;
