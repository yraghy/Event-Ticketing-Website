import express from "express";
import userController from "../controllers/UserController.js";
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
  authorizationMiddleware(["Standard User", "System Admin"]),
  userController.getCurrentUser
);
// Get a user by ID (System Admin only)
router.get(
  "/:id",
  authorizationMiddleware(["System Admin"]),
  userController.getUser
);

// Update current user (Admin and Standard User)
router.put(
  "/profile",
  authorizationMiddleware(["System Admin", "Standard User"]),
  userController.updateCurrentUser
);

// Update a specific user (System Admin only)
router.put(
  "/:id",
  authorizationMiddleware(["System Admin"]),
  userController.updateCurrentUser
);

// Update user role (System Admin only)
router.put(
  "/:id",
  authorizationMiddleware(["System Admin"]),
  userController.updateUserRole
);

// Delete a user (System Admin only)
router.delete(
  "/:id",
  authorizationMiddleware(["System Admin"]),
  userController.deleteUser
);

// Get current user's bookings (Standard User only)
router.get(
  "/bookings",
  authorizationMiddleware(["Standard User"]),
  userController.getCurrentUserBookings
);

// Get current user's events (Event Organizer only)
router.get(
  "/events",
  authorizationMiddleware(["Organizer"]),
  userController.getCurrentUserEvents
);

// Get analytics for current user's events (Event Organizer only)
router.get(
  "/events/analytics",
  authorizationMiddleware(["Organizer"]),
  userController.getCurrentUserEventAnalytics
);
export default router;
