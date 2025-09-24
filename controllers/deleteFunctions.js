const User = require('../models/user');
const Task = require('../models/task');

// delete task and remove the task frorm its assignedUser's pendingTasks
const delete_task = async (req, res, Task) => {
    const id = req.params.id;

    try {
        // get task and check if it exists
        const task = await Task.findById(id)
        if (!task) {
            return res.status(404).json({ message: "Task not found", data: null });
        }

        // if it has an assigned user, remove the task from that user's pendingTasks
        if (task.assignedUser) {
            await User.findByIdAndUpdate(
                task.assignedUser,
                { $pull: { pendingTasks: task._id.toString() } } // $pull removes all matching entries
            );
        }

        // Delete the task itself
        await Task.findByIdAndDelete(id);

        res.status(200).json({
            message: "Task deleted successfully",
            data: null
        });
        
    } catch (err) {
        res.status(500).json({ message: "Internal Server Error", data: err });
    }
}

// delete user and unassign the user's pending tasks
const delete_user = async (req, res, User) => {
    const id = req.params.id;
    try {
        // get user and check if it exists
        const user = await User.findById(id);
        if (!user) {
            return res.status(404).json({ message: "User not found", data: null });
        }

        // if user has pending tasks, unassign the user from each task
        if (user.pendingTasks) {
            await Task.updateMany(
                { _id: { $in: user.pendingTasks }},
                { $set: { assignedUser: "", assignedUserName: "unassigned" }}
            );
        }

        // delete the user
        await User.findByIdAndDelete(id);

        res.status(200).json({
            message: "User deleted successfully",
            data: null
        });

    } catch (err) {
        res.status(500).json({ message: "Internal Server Error", data: err });
    }
}

module.exports = {
    delete_task,
    delete_user
}


/* old function

// delete specified User/Task
const id_delete = (req, res, Model) => {
    const id = req.params.id;
    const name = Model.modelName;

    Model.findByIdAndDelete(id)
        .then(result => {
            res.status(200).json({
                message: `${name} deleted successfully`,
                data: result
            });
        })
        .catch(err => {
            res.status(500).json({ message: "Internal Server Error", data: err });
        });
}
*/