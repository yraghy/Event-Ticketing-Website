import express from "express";
import userController from "../controllers/UserController.js";
import authorizationMiddleware from "../middleware/authorizationMiddleware.js";

const router = express.Router();
router.get(
  "/bookings",
  authorizationMiddleware(["Standard User", "System Admin"]),
  userController.getCurrentUserBookings
);

// Get current user's events (Event Organizer only)
router.get(
  "/events",
  authorizationMiddleware(["Organizer", "System Admin"]),
  userController.getCurrentUserEvents
);

// Get analytics for current user's events (Event Organizer only)
router.get(
  "/events/analytics",
  authorizationMiddleware(["Organizer", "System Admin"]),
  userController.getCurrentUserEventAnalytics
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
export default router;
