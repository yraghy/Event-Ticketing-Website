const express = require("express");
const UserController = require("../Controllers/userController");
const authorizationMiddleware = require("../middleware/authorizationMiddleware");
const router = express.Router();

// register a user
router.post("/register", UserController.registerUser);

// user login
router.post("/login", UserController.loginUser);

// forget password
router.put("/forgetPassword", UserController.forgetPassword);

// get all users
router.get("/", authorizationMiddleware(['admin']), UserController.getAllUsers);

// get current user
router.get('/profile', authorizationMiddleware(['admin', 'user']), UserController.getCurrentUser);

//update current user
router.put('/profile', authorizationMiddleware(['admin', 'user']), UserController.updateCurrentUser);

// get a user by id
router.get('/:id', authorizationMiddleware(['admin']), UserController.getUser);

//update certain user
router.put('/:id', authorizationMiddleware(['admin']), UserController.updateUser);

// update user role
router.put('/:id', authorizationMiddleware(['admin']), UserController.updateUserRole);

//delete a user
router.delete('/:id', authorizationMiddleware(['admin']), UserController.deleteUser);

module.exports = router;