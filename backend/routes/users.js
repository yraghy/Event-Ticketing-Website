import express from "express";
import multer from "multer";
import userController from "../controllers/UserController.js";
import authorizationMiddleware from "../middleware/authorizationMiddleware.js";

const router = express.Router();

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

// Get analytics of the current user's events (Event Organizer only)
router.get(
  "/events/analytics",
  authorizationMiddleware(["Organizer"]),
  userController.getCurrentUserEventAnalytics
);
// Get a list of all users (Admin only)
router.get(
  "/",
  authorizationMiddleware(["System Admin"]),
  userController.getAllUsers
);

// Get current user's profile (Authenticated Users only)
router.get(
  "/profile",
  authorizationMiddleware(["Standard User", "Organizer", "System Admin"]),
  userController.getCurrentUser
);

// Update current user's profile (Authenticated Users only)
router.put(
  "/profile",
  authorizationMiddleware(["Standard User", "Organizer", "System Admin"]),
  userController.updateCurrentUser
);

// Get details of a single user (Admin only)
router.get(
  "/:id",
  authorizationMiddleware(["System Admin"]),
  userController.getUser
);

// Update user’s role (Admin only)
router.put(
  "/:id",
  authorizationMiddleware(["System Admin"]),
  userController.updateUserRole
);

// Delete a user (Admin only)
router.delete(
  "/:id",
  authorizationMiddleware(["System Admin"]),
  userController.deleteUser
);


// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, "uploads/"); // Ensure this folder exists
    },
    filename: (req, file, cb) => {
        cb(null, `${Date.now()}-${file.originalname}`);
    },
});
const upload = multer({ storage });

router.post(
    "/upload-profile-picture",
    authorizationMiddleware(["Standard User", "Organizer", "System Admin"]),
    upload.single("profilePicture"),
    userController.uploadProfilePicture
);

export default router;
