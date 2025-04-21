import mongoose from "mongoose";

const eventSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String },
    date: { type: Date, required: true },
    location: { type: String, required: true },
    category: { type: String },
    image: { data: Buffer, contentType: String },
    ticketPricing: { type: Number, required: true, min: 0 },
    totalTickets: { type: Number, required: true, min: 0 },
    remainingTickets: { type: Number, required: true, min: 0 },
    organizer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    status: {
      type: String,
      enum: ["approved", "pending", "declined"],
      default: "pending",
    }, // Event status
  },
  { timestamps: true }
);

const EventModel = mongoose.model("Event", eventSchema);
export default EventModel;
