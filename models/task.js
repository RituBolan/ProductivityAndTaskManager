const mongoose=require("mongoose");

const taskSchema= new mongoose.Schema({
    title: {
        type: String,
        required: true,
    },
    description: {
        type: String,
        required: true,
    },
    priority: {
        type: String,
        enum: ["Low", "Medium", "High"],
        required: true,
    },
    status: {
        type: String,
        enum: ["Pending", "In Progress", "Completed"],
        default: "Pending",
    },
    deadline: {
        type: Date,
        required: true,
    },
    completedAt: {
        type: Date,
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: "user",
    }
},{ timestamps: true});

taskSchema.index({ userId: 1, deadline: 1 });

const Task = mongoose.model("task",taskSchema);

module.exports = Task;