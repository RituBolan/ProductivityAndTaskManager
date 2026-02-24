const express= require("express");
const { requireAuth } = require("../middlewares/authentication");
const { handleGetDashboard } = require("../controllers/dashboard");

const router=express.Router();

router.get("/", requireAuth, handleGetDashboard);

module.exports = router;