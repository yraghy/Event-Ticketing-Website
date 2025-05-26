import express from "express";
const router = express.Router();
const publicRouter = express.Router();
import authorizationMiddleware from "../middleware/authorizationMiddleware.js";
import EventController from "../controllers/EventController.js";

// Public routes (no authentication required)
publicRouter.get("/approved", EventController.GetAllApprovedEvents);
publicRouter.get("/:id", EventController.GetEventById);

// Protected routes (require authentication)
// Create a new event (Event Organizer only)
router.post(
  "/",
  authorizationMiddleware(["Organizer"]),
  EventController.CreateEvent
);

// Get list of all events (Admin & Organizer only)
router.get(
  "/all",
  authorizationMiddleware(["Organizer", "System Admin"]),
  EventController.GetAllEvents
);

// Update an event (Event Organizer or System Admin)
router.put(
  "/:id",
  authorizationMiddleware(["Organizer", "System Admin"]),
  EventController.UpdateEvent
);

// Delete an event (Event Organizer or System Admin)
router.delete(
  "/:id",
  authorizationMiddleware(["Organizer", "System Admin"]),
  EventController.DeleteEvent
);

export { router as default, publicRouter };