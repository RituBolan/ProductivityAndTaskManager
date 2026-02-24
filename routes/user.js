const express= require("express");
const { requireAuth } = require("../middlewares/authentication");
const router= express.Router();
const upload = require("../middlewares/upload");
const User=require("../models/user");
const {createTokenForUser}= require("../services/auth");
const {handlePostSignin,handlePostSignup, handlePostCompleteProfile,}= require("../controllers/user");

router.get("/signup", (req,res)=>{
    res.render("signup");
});

router.get("/signin", (req,res)=>{
    res.render("signin");
});

router.get("/complete-profile", requireAuth, (req, res) => {
  res.render("completeProfile");
});

router.get("/logout",(req,res)=>{
    res.clearCookie('token').redirect("/");
});


router.post("/complete-profile",requireAuth, upload.single("profileImage"), handlePostCompleteProfile);

router.post("/signup", handlePostSignup);

router.post("/signin",handlePostSignin);


module.exports = router;

