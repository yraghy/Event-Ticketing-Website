import userController from "../controllers/userController.js";
const express = require("express");
const router = express.Router();

// Register a user
router.post("/register", userController.registerUser);

// User login
router.post("/login", userController.loginUser);

// Forget password
router.put("/forgetPassword", userController.forgetPassword);

export default router;
