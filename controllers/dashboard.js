const Task = require("../models/task");

async function handleGetDashboard(req,res){
    const today= new Date();
    
            const startOfWeek =  new Date(today);
            startOfWeek.setDate(today.getDate()- today.getDay()+ 1);
            const endOfWeek= new Date(startOfWeek);
            endOfWeek.setDate(startOfWeek.getDate()+ 7);
    
            const totalTasks= await Task.countDocuments({
                userId: req.user._id,
            });
    
            const completedTasksCount =  await Task.countDocuments({
                userId: req.user._id,
                status: "Completed",
            });
    
            const overdueTasksCount= await Task.countDocuments({
                userId: req.user._id,
                deadline: {$lt: today},
                status: {$ne: "Completed"}
            });
    
            const overdueTasks= await Task.find({
                userId: req.user._id,
                deadline: {$lt: today},
                status: {$ne: "Completed"}
            }).lean(); 
    
            const completedTasks = await Task.find({ 
                userId: req.user._id, 
                atatus: "Completed", 
                deadline: { $gte: startOfWeek, $lte: endOfWeek } }).lean();
    
            const completionRate = totalTasks>0 ? ((completedTasksCount/ totalTasks) * 100).toFixed(1) : 0;
    
            res.render("dashboard", {
                completedTasksCount,
                completionRate,
                overdueTasksCount,
                overdueTasks,
                completedTasks,
            });
}

module.exports= { handleGetDashboard};