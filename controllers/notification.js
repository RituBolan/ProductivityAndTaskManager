const Notification= require("../models/notification");
const Task= require("../models/task");

async function handleNotificationReadAll(req,res){
    await Notification.updateMany(
        {userId: req.user._id , isRead: false},
        {$set: {isRead: true}},
    );
    res.json({success: true});
}

async function handleMarkSingleRead(req,res){
    await Notification.findOneAndUpdate(
        { _id: req.params.id, userId: req.user._id, },
        { $set: { isRead: true}},
    );
    res.json({success: true});
}

async function handleGetNotification(req,res){
    try{
    const notifications= await Notification.find({
        userId: req.user._id,
    }).sort({createdAt: -1}).lean();

    if(!notifications){
        throw new Error("Notification not Found");
        
    }

    res.render("notifications", {notifications});}
    catch(error){
        console.error(error);
    }
}

module.exports= {
    handleNotificationReadAll,
    handleGetNotification,
    handleMarkSingleRead,
};