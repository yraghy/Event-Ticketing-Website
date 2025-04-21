import EventModel from "../models/EventModel.js";
import UserModel from "../models/UserModel.js";
const EventController = {
  CreateEvent: async (req, res) => {
    try {
      const {
        title,
        description,
        date,
        location,
        organizerId,
        ticketPricing,
        totalTickets,
        remainingTickets,
        category,
      } = req.body;

      // Validate if the organizer exists
      const organizer = await UserModel.findById(organizerId);
      if (!organizer) {
        return res.status(404).json({ message: "Organizer not found" });
      }

      const newEvent = new EventModel({
        title,
        description,
        date,
        location,
        organizer: organizerId, // Reference to the organizer
        ticketPricing,
        totalTickets,
        remainingTickets,
        category,
      });

      const savedEvent = await newEvent.save();
      res.status(201).json(savedEvent);
    } catch (error) {
      res.status(500).json({ message: "Error creating event", error });
    }
  },
  GetAllApprovedEvents: async (req, res) => {
    try {
      const events = await EventModel.find({ status: 'approved' });
      res.status(200).json(events);
    } catch (error) {
      console.error("Error fetching approved events:", error);
      res.status(500).json({ message: "Error fetching approved events", error });
    }
  },
  GetAllEvents: async (req, res) => {
    try {
      const events = await EventModel.find({});
      res.status(200).json(events);
    } catch (error) {
      console.error("Error fetching events:", error);
      res.status(500).json({ message: "Error fetching events", error });
    }
  },
  GetEventById: async (req, res) => {
    try {
      const { id } = req.params;
      const event = await EventModel.findById(id);
      if (!event) {
        return res.status(404).json({ message: "Event not found" });
      }
      res.status(200).json(event);
    } catch (error) {
      res.status(500).json({ message: "Error fetching event", error });
    }
  },
  UpdateEvent: async (req, res) => {
    try {
      const { id } = req.params;
      const updatedEvent = await EventModel.findByIdAndUpdate(id, req.body, {
        new: true,
      });
      if (!updatedEvent) {
        return res.status(404).json({ message: "Event not found" });
      }
      res.status(200).json(updatedEvent);
    } catch (error) {
      res.status(500).json({ message: "Error updating event", error });
    }
  },
  DeleteEvent: async (req, res) => {
    try {
      const { id } = req.params;
      const deletedEvent = await EventModel.findByIdAndDelete(id);
      if (!deletedEvent) {
        return res.status(404).json({ message: "Event not found" });
      }
      res.status(200).json({ message: "Event deleted successfully" });
    } catch (error) {
      res.status(500).json({ message: "Error deleting event", error });
    }
  },
  GetUserEvents: async (req, res) => {
    try {
      const { userId } = req.params;
      const userEvents = await EventModel.find({ organizer: userId });
      res.status(200).json(userEvents);
    } catch (error) {
      res.status(500).json({ message: "Error fetching user events", error });
    }
  },
  GetApprovedEvents: async (req, res) => {
    try {
      const approvedEvents = await EventModel.find({ status: "approved" });
      res.status(200).json(approvedEvents);
    } catch (error) {
      console.error("Error fetching approved events:", error);
      res
        .status(500)
        .json({ message: "Error fetching approved events", error });
    }
  },

  // Get list of all events (Admin only)
  GetAllEventsAdmin: async (req, res) => {
    try {
      const allEvents = await EventModel.find(); // Fetch all events regardless of status
      res.status(200).json(allEvents);
    } catch (error) {
      console.error("Error fetching all events:", error);
      res.status(500).json({ message: "Error fetching all events", error });
    }
  },
};

export default EventController;