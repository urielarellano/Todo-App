const mongoose = require('mongoose');
const User = require('../models/user');
const Task = require('../models/task');
const queryWithParams = require('./queryWithParams');

// get list of all Users or Tasks
const list = (req, res, Model) => {
    queryWithParams(Model, req.query)
        .then(result => res.json(result))
        .catch(err => {
            res.status(500).json({ message: "Internal Server Error", data: err })
        });
}

// create a new User or Task
const post = async (req, res, Model) => {
    const name = Model.modelName; // "User" or "Task"
    try {
        const newDoc = new Model(req.body);
        const result = await newDoc.save();

        // If creating a Task that has an assignedUser and is not completed,
        // update that User's pendingTasks array
        if (name === "Task" && result.assignedUser && !result.completed) {
            await User.findByIdAndUpdate(
                result.assignedUser,
                { $push: { pendingTasks: result._id.toString() } },
                { new: true }
            );
        }

        res.status(201).json({
            message: `${name} created successfully`,
            data: result
        });
    } catch (err) {
        if (err.name === "ValidationError") {
            return res.status(400).json({
                message: "Validation failed",
                data: err.errors
            });
        }
        res.status(500).json({ 
            message: "Internal Server Error", 
            data: err 
        });
    }
}

// get specified User or Task
const id_get = (req, res, Model) => {
    const id = req.params.id; // get user id
    const name = Model.modelName;
    const params = req.query;
    const select = params.select ? JSON.parse(params.select) : {};
    
    // check if id parameter is valid
    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(404).json({ message: `${name} Not Found`, data: null });
    }

    Model.findById(id)
        .select(select)
        .then(result => {
            if (!result) { // if no user was found with that id
                return res.status(404).json({ message: `${name} Not Found`, data: null });
            }
            var data = {
                "message": "OK",
                "data": result
            };
            res.status(200).json(data);
        })
        .catch(err => {
            res.status(500).json({ message: "Internal Server Error", data: err });
        });
}

module.exports = {
    list,
    post,
    id_get
}