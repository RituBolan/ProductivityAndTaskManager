const Task= require("../models/task");
const Notification= require("../models/notification");

async function handlePostCreateTask(req,res){
    try{
        const taskList={
            title: req.body.title,
            description: req.body.description,
            priority: req.body.priority,
            deadline: req.body.deadline,
            status: req.body.status,
            userId: req.user._id,
        };
        const newTask= await Task.create(taskList);
    
        await Notification.create({
            userId: req.user._id,
            message: `New task "${newTask.title}" created`
        })
        return res.redirect("/task/viewTask");}
        catch(error){
            console.error("Error in creating task: ",error);
            return res.status(500).send("Failed to create task");
        }
}

async function handleGetViewAllTasks(req,res){
    const search=req.query.search || "";
    const priority=req.query.priority || "";
    const status=req.query.status || "";
    const page=parseInt(req.query.page) || 1;

    const limit=5;
    const skip= (page- 1)*limit;

    let query= { userId: req.user._id};

    if(search.trim() !== ""){
        const searchRegex = new RegExp(search,"i");
        query.$or=[
            { title: searchRegex }, 
            { priority: searchRegex }, 
            { description: searchRegex }
        ];
    }

    if(priority)query.priority=priority;
    if(status) query.status=status;

    const totalCount=await Task.countDocuments(query);
    const totalPages=Math.ceil(totalCount/limit);

    const allTasks= await Task.find(query).sort({deadline: 1, priority:1}).skip(skip).limit(limit).lean();

    const today= new Date();
    const tomorrow= new Date(today);
    tomorrow.setDate(today.getDate()+1);

    const endOfWeek = new Date(today);
    endOfWeek.setDate(today.getDate()+ (7-today.getDay()));

    const overdueTasks=allTasks.filter(t=>new Date(t.deadline)< today && t.status !== "Completed");
    const todayTasks=allTasks.filter(t=> new Date(t.deadline).toDateString()===today.toDateString());
    const tomorrowTasks=  allTasks.filter(t=> new Date(t.deadline).toDateString()===tomorrow.toDateString());
    const weekTasks=  allTasks.filter(t=> new Date(t.deadline)>tomorrow && new Date(t.deadline) <= endOfWeek );
    const laterTasks=  allTasks.filter(t=> new Date(t.deadline) > endOfWeek);
    
    res.render("viewTask", {
        search,
        priority,
        status,
        user: req.user,

        overdueTasks,
        todayTasks,
        tomorrowTasks,
        weekTasks,
        laterTasks,

        currentPage: page,
        totalPages,
        allTasks,
    });
}

async function handlePostDeleteTask(req,res){
    try {
        console.log("Delete request for:", req.params.id, "by user:", req.user._id);
        await Task.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
        res.redirect("/task/viewTask");
    }catch(error){
        console.error("Errror deleting task: ",error);
        res.status(500).send("Failed to delete task");
    }
}

async function handlePostUpdateTaskStatus(req,res){
    try { 
        const { status } = req.body;
        const updateData ={status};

        if( status === "Completed"){
            updateData.completedAt =  new Date();
        }else{
            updateData.completedAt= null;
        }

        await Task.findOneAndUpdate(
            { _id: req.params.id, userId: req.user._id },
            updateData );
        res.redirect("/task/viewTask"); 
    } catch (error) {
        console.error("Error updating task:", error); 
        res.status(500).send("Failed to update task"); }
}

async function handlePostEditTask(req,res){
    try{
        const{ priority, status, deadline} = req.body;

        const task= await Task.findOne({
            _id: req.params.id,
            userId: req.user._id,
        });

        if(!task) return res.status(404).send("Task not found");

        task.priority= priority;
        task.status=status;
        task.deadline= deadline;

        if(status === "Completed"){
            task.completedAt = new Date();
        }else{
            task.completedAt= null;
        }

        await task.save();

        await Notification.create({
            userId: req.user._id,
            message: `Task "${task.title}" marked as (${status})`
        })

        res.redirect(`/task/viewTask/${req.params.id}`);
    }catch(error){
        console.error(error);
        res.status(500).send("Update Failed");
    }
}

async function handleGetViewSpecificTask(req,res){
    const taskId = req.params.id;
    const task= await Task.findOne({
        _id: taskId, 
        userId: req.user._id}).lean();
    
    if(!task){
        return res.status(404).send("Task not found");
    }
    res.render("taskDetails", {task});
}

module.exports= {
    handlePostCreateTask,
    handleGetViewAllTasks,
    handlePostDeleteTask,
    handlePostUpdateTaskStatus,
    handlePostEditTask,
    handleGetViewSpecificTask,
};