const express = require('express');
const router = express.Router();
const controller = require('../controllers/users-tests-controller');
const put_controller = require('../controllers/putFunctions');
const delete_controller = require('../controllers/deleteFunctions');
var User = require('../models/user');
// route each endpoint to its function in controller

// /users
router.route('/')
    .get((req, res) => controller.list(req, res, User))
    .post((req, res) => controller.post(req, res, User));

// /users/:id
router.route('/:id')
    .get((req, res) => controller.id_get(req, res, User))
    .put((req, res) => put_controller.id_put_user(req, res, User))
    .delete((req, res) => delete_controller.delete_user(req, res, User));


module.exports = router;