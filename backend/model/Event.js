const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String},
    date: { type: Date, required: true },
    location: { type: String, required: true },
    category: { type: String},
    image: {
        data: Buffer,
        contentType: String
    },
    ticketPricing: { type: Number, required: true, min: 0 },
    totalTickets: { type: Number, required: true, min: 0 },
    remainingTickets: { type: Number, required: true, min: 0 },
    organizer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        validate: {
            validator: async function(userId) {
                const user = await mongoose.model("User").findById(userId);
                return user && user.role === "Organizer";
            },
            message: "Organizer must be a user with the 'Organizer' role."
        }
    }
}, { timestamps: true });

module.exports = mongoose.model("Event", eventSchema);
