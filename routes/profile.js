const express= require("express");
const {handlePostEditProfile,}= require("../controllers/user");
const {requireAuth}= require("../middlewares/authentication");
const User = require("../models/user");
const upload = require("../middlewares/upload");

const router=express.Router();

router.get("/", requireAuth, async (req,res)=>{
    const user= await User.findById(req.user._id);
    res.render("profile",{user});
});

router.get("/edit", requireAuth, async (req,res)=>{
    const user= await User.findById(req.user._id);
    res.render("editProfile",user);
});


router.post("/edit", requireAuth, upload.single("profileImage"), handlePostEditProfile);

module.exports= router;