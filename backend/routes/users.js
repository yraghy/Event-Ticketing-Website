import express from "express";
import userController from "../controllers/userController.js";
import authorizationMiddleware from "../middleware/authorizationMiddleware.js";

const router = express.Router();

// Get all users (System Admin only)
router.get(
  "/",
  authorizationMiddleware(["System Admin"]),
  userController.getAllUsers
);

// Get current user (Admin and Standard User)
router.get(
  "/profile",
  authorizationMiddleware(["System Admin", "Standard User"]),
  userController.getCurrentUser
);

// Update current user (Admin and Standard User)
router.put(
  "/profile",
  authorizationMiddleware(["System Admin", "Standard User"]),
  userController.updateCurrentUser
);

// Get a user by ID (System Admin only)
router.get(
  "/:id",
  authorizationMiddleware(["System Admin"]),
  userController.getUser
);

// Update a specific user (System Admin only)
router.put(
  "/:id",
  authorizationMiddleware(["System Admin"]),
  userController.updateCurrentUser
);

// Update user role (System Admin only)
router.put(
  "/:id/role",
  authorizationMiddleware(["System Admin"]),
  userController.updateUserRole
);

// Delete a user (System Admin only)
router.delete(
  "/:id",
  authorizationMiddleware(["System Admin"]),
  userController.deleteUser
);

export default router;
