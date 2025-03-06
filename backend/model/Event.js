const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema(
    {
        title: { type: String, required: true },
        description: { type: String },
        date: { type: Date, required: true },
        location: { type: String, required: true },
        category: { type: String },
        image: { data: Buffer, contentType: String },

        ticketPricing: {
            type: Number,
            required: true,
            min: 0
        }, // Ticket pricing
        totalTickets: {
            type: Number,
            required: true,
            min: 0
        }, // Total amount of tickets
        remainingTickets: {
            type: Number,
            required: true,
            min: 0
        }, // Remaining tickets
        organizer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        }, // Organizer Ref
    },
    { timestamps: true }
);

module.exports = mongoose.model("Event", eventSchema);