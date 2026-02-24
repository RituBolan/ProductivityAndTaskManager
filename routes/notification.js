const express= require("express");
const {requireAuth, }=require("../middlewares/authentication");
const { handleNotificationReadAll, handleGetNotification, handleMarkSingleRead } = require("../controllers/notification");
const router= express.Router();

router.get("/", requireAuth, handleGetNotification);

router.get("/back", async (req,res)=>{
    res.json({message: "Notification route works"});
});

router.patch("/read-all", requireAuth, handleNotificationReadAll);

router.patch("/read/:id", requireAuth, handleMarkSingleRead);

module.exports= router;