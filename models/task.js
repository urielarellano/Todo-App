var mongoose = require('mongoose');

var taskSchema = mongoose.Schema({
    name: {
        type: String,
        required: [true, "Name is required"]
    },
    description: String,
    deadline: {
        type: Date,
        required: [true, "Deadline is required"]
    },
    completed: Boolean,
    assignedUser: { type: String, default: "" },
    assignedUserName: { type: String, default: "unassigned" },
    dateCreated: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Task', taskSchema);