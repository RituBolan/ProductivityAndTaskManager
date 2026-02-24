const express=require("express");
const {requireAuth, }= require("../middlewares/authentication");
const { handlePostCreateTask, handleGetViewAllTasks, handlePostDeleteTask,
     handlePostUpdateTaskStatus, handlePostEditTask, 
     handleGetViewSpecificTask, } = require("../controllers/task");


const router=express.Router();

router.get("/createTask",requireAuth , (req,res)=>{
    res.render("createTask");
});

router.get("/viewTask/:id", requireAuth, handleGetViewSpecificTask);

router.post("/viewTask/:id/edit", requireAuth,handlePostEditTask);

router.post("/update/:id", requireAuth, handlePostUpdateTaskStatus);

router.post("/delete/:id",requireAuth , handlePostDeleteTask);

router.get("/viewTask",requireAuth , handleGetViewAllTasks);

router.post("/createTask", requireAuth, handlePostCreateTask);



module.exports= router;