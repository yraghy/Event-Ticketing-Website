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


// Get list of all approved events (Public)
router.get("/approved", EventController.GetAllApprovedEvents);

// Get list of all events regardless of approval status (Admin & Organizer only)
router.get(
  "/all",
  authorizationMiddleware(["Organizer", "System Admin"]),
  EventController.GetAllEvents
);

// Default route now returns only approved events
router.get("/", EventController.GetAllApprovedEvents);

// Get list of all events (Public)
router.get("/", EventController.GetAllEvents);


router.get("/", EventController.GetApprovedEvents);

// Get list of all events (Admin only)
router.get(
  "/all",
  authorizationMiddleware(["System Admin"]),
  EventController.GetAllEventsAdmin
);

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