import express from "express";
import userController from "../controllers/userController.js";

const router = express.Router();
// Register a user
router.post("/register", userController.register);

// User login
router.post("/login", userController.login);

// Forget password
router.put("/forgetPassword", userController.forgetPassword);

export default router;
