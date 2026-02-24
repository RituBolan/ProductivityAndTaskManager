require("dotenv").config();

const express= require("express");
const mongoose=require("mongoose");
const path= require("path");
const Task= require("./models/task");
const userRouter= require("./routes/user");
const taskRouter= require("./routes/task");
const dashboardRouter= require("./routes/dashboard");
const notificationRouter= require("./routes/notification");
const profileRouter= require("./routes/profile");
const cookieParser= require("cookie-parser");
const {checkForAuthenticationCookie, requireAuth, attachNotifications,} = require("./middlewares/authentication");

const app=express();
const PORT= process.env.PORT;

mongoose.connect(process.env.MONGO_URL).then(()=> console.log("Mongo DB connected"));

app.set("view engine","ejs");
app.set("views",path.resolve("./views"));

app.use(express.urlencoded({extended: false}));
app.use(cookieParser());
app.use(checkForAuthenticationCookie('token'));
app.use(express.static(path.resolve("./public")));

app.use(async (req,res,next)=>{
    if(req.user){
        res.locals.user= req.user;
    }
    else{
        res.locals.user=null;
    }
    next();
});

app.use(attachNotifications);
app.use("/user",userRouter);
app.use("/task",taskRouter);
app.use("/dashboard",dashboardRouter);
app.use("/notification",notificationRouter);
app.use("/profile",profileRouter);



app.get("/", requireAuth, async (req,res)=>{
    res.render("home",{notifications: []});
});


app.listen(PORT,()=> console.log(`Server started at : ${PORT}`));