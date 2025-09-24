const User = require('../models/user');
const Task = require('../models/task');

// put task
const id_put_task = async (req, res, Task) => {
    const id = req.params.id;
    const newTask = req.body;

    try {
        // 1Find the existing document
        const existingTask = await Task.findById(id);
        if (!existingTask) {
            return res.status(404).json({ message: `Task Not Found`, data: null });
        }

        // Handle Task-specific two-way reference logic
        const oldUserId = existingTask.assignedUser?.toString();
        const newUserId = newTask.assignedUser;

        // Remove task from old user's pendingTasks if reassigned
        if (oldUserId && oldUserId !== newUserId) {
            await User.findByIdAndUpdate(
                oldUserId,
                { $pull: { pendingTasks: existingTask._id } }
            );
        }

        // Add task to new user's pendingTasks and update assignedUserName
        if (newUserId) {
            const newUser = await User.findById(newUserId);
            if (!newUser) return res.status(400).json({ message: "Assigned User not found", data: null });
            newTask.assignedUserName = newUser.name;

            if (!newTask.completed) {
                await User.findByIdAndUpdate(
                    newUserId,
                    { $addToSet: { pendingTasks: existingTask._id } }
                );
            } else {
                await User.findByIdAndUpdate(
                    newUserId,
                    { $pull: { pendingTasks: existingTask._id } }
                );
            }
        }
         else {
            // Unassign task
            newTask.assignedUserName = "unassigned";
        }

        // Update the document (partial update)
        const updatedDoc = await Task.findByIdAndUpdate(
            id,
            { $set: newTask },
            { new: true, runValidators: true }
        );

        res.status(200).json({
            message: `Task replaced successfully`,
            data: updatedDoc
        });

    } catch (err) {
        if (err.name === 'ValidationError') {
            return res.status(400).json({ message: "Validation failed", data: err.errors });
        }
        res.status(500).json({ message: "Internal Server Error", data: err });
    }
};

// put user
const id_put_user = async (req, res, User) => {
    const id = req.params.id;
    const newUser = req.body;

    try {
        // Find the existing user
        const existingUser = await User.findById(id);
        if (!existingUser) {
            return res.status(404).json({ message: `User Not Found`, data: null });
        }

        // Handle two-way reference for pendingTasks
        const oldTaskIds = existingUser.pendingTasks.map(t => t.toString());
        const newUserIds = newUser.pendingTasks || [];

        // Remove user assignment from tasks that are no longer pending
        const removedTasks = oldTaskIds.filter(tid => !newUserIds.includes(tid));
        if (removedTasks.length > 0) {
            await Task.updateMany(
                { _id: { $in: removedTasks } },
                { $set: { assignedUser: "", assignedUserName: "unassigned" } }
            );
        }

        // Assign user to new tasks
        const addedTasks = newUserIds.filter(tid => !oldTaskIds.includes(tid));
        if (addedTasks.length > 0) {
            await Task.updateMany(
                { _id: { $in: addedTasks } },
                { $set: { assignedUser: existingUser._id, assignedUserName: existingUser.name } }
            );
        }

        // Update the user document
        const updatedUser = await User.findByIdAndUpdate(
            id,
            { $set: newUser },
            { new: true, runValidators: true }
        );

        res.status(200).json({
            message: `User replaced successfully`,
            data: updatedUser
        });

    } catch (err) {
        if (err.name === 'ValidationError') {
            return res.status(400).json({ message: "Validation failed", data: err.errors });
        }
        res.status(500).json({ message: "Internal Server Error", data: err });
    }
};

module.exports = {
    id_put_task,
    id_put_user
}


/*  
old function:

// replace entire User/Task with supplied User/Task or 404 error
const id_put = (req, res, Model) => {
    const id = req.params.id; // get user/task id
    const name = Model.modelName;
    const newDoc = req.body; // get supplied User/Task

    Model.findOneAndUpdate( // find by id and update with newDoc
        { _id: id },
        newDoc,
        {
            new: true,
            overwrite: true,
            runValidators: true
        })
        .then(result => {
            if (!result) { // if document doesn't exist
                return res.status(404).json({ message: `${name} Not Found`, data: null });
            }

            res.status(200).json({
                message: `${name} replaced successfully`,
                data: result
            });
        })
        .catch(err => {
            // Client error
            if (err.name === 'ValidationError') {
                return res.status(400).json({message: "Validation failed", data: err.errors});
            }
            //server error
            res.status(500).json({ message: "Internal Server Error", data: err });
        });
}
*/