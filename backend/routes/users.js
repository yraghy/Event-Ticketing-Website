import express from "express";
import UserController from "../controllers/userController.js";
import authorizationMiddleware from "../middleware/authorizationMiddleware.js";

const router = express.Router();

// Register a user
router.post("/register", UserController.registerUser);

// User login
router.post("/login", UserController.loginUser);

// Forget password
router.put("/forgetPassword", UserController.forgetPassword);

// Get all users (System Admin only)
router.get("/", authorizationMiddleware(["System Admin"]), UserController.getAllUsers);

// Get current user (Admin and Standard User)
router.get("/profile", authorizationMiddleware(["System Admin", "Standard User"]), UserController.getCurrentUser);

// Update current user (Admin and Standard User)
router.put("/profile", authorizationMiddleware(["System Admin", "Standard User"]), UserController.updateCurrentUser);

// Get a user by ID (System Admin only)
router.get("/:id", authorizationMiddleware(["System Admin"]), UserController.getUser);

// Update a specific user (System Admin only)
router.put("/:id", authorizationMiddleware(["System Admin"]), UserController.updateUser);

// Update user role (System Admin only)
router.put("/:id/role", authorizationMiddleware(["System Admin"]), UserController.updateUserRole);

// Delete a user (System Admin only)
router.delete("/:id", authorizationMiddleware(["System Admin"]), UserController.deleteUser);

export default router;