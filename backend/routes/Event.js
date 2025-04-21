import express from "express";
const router = express.Router();
import authorizationMiddleware from "../middleware/authorizationMiddleware.js";
import EventController from "../controllers/EventController.js";

// Create a new event (Event Organizer only)
router.post(
  "/CreateEvent",
  authorizationMiddleware(["Organizer"]),
  EventController.CreateEvent
);
router.get("/", EventController.GetApprovedEvents);

// Get list of all events (Admin only)
router.get(
  "/all",
  authorizationMiddleware(["System Admin"]),
  EventController.GetAllEventsAdmin
);

// Get list of all events (Public)
router.get("/", EventController.GetAllEvents);

// Get details of a single event (Public)
router.get("/:id", EventController.GetEventById);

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

export default router;
