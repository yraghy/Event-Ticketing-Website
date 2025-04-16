const express = require("express");
const UserController = require("backend/controllers/userController");
const authorizationMiddleware = require("backend/middleware/authorizationMiddleware");
const router = express.Router();

// get all users
router.get("/", authorizationMiddleware(['System Admin','Organizer']), UserController.getAllUsers);

// get current Standard User
router.get('/current', authorizationMiddleware(['System Admin', 'Standard User','Organizer']), UserController.getCurrentUser);

//update current Standard User
router.put('/:id', authorizationMiddleware(['System Admin', 'Standard User','Organizer']), UserController.updateCurrentUser);

// get a Standard User by id
router.get('/:id', authorizationMiddleware(['System Admin','Organizer']), UserController.getUser);

//update certain Standard User
router.put('/:id', authorizationMiddleware(['System Admin']), UserController.updateUser);

// update Standard User role
router.put('/:id', authorizationMiddleware(['System Admin']), UserController.updateUserRole);

//delete a Standard User
router.delete('/:id', authorizationMiddleware(['System Admin']), UserController.deleteUser);