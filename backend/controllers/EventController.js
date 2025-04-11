const EventModel = require("../models/EventModel");
const UserModel = require("../models/UserModel");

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

      const newEvent = new EventModel({
        title,
        description,
        date,
        location,
        organizer: organizerId,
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
};

module.exports = EventController;
