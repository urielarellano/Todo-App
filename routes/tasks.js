const express = require('express');
const router = express.Router();
const controller = require('../controllers/users-tests-controller');
const put_controller = require('../controllers/putFunctions');
const delete_controller = require('../controllers/deleteFunctions');
var Task = require('../models/task');
// route each endpoint to its function in controller

// /tasks
router.route('/')
    .get((req, res) => controller.list(req, res, Task))
    .post((req, res) => controller.post(req, res, Task));

// /tasks/:id
router.route('/:id')
    .get((req, res) => controller.id_get(req, res, Task))
    .put((req, res) => put_controller.id_put_task(req, res, Task))
    .delete((req, res) => delete_controller.delete_task(req, res, Task));


module.exports = router;