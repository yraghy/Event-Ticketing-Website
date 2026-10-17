// Seeds demo users, events and bookings so the site has content to show.
//
//   npm run seed              # local databases only
//   npm run seed -- --force   # also allowed against a remote MONGO_URI
//
// Safe to re-run: it only replaces data owned by the demo accounts below.
import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcrypt";
import UserModel from "./models/UserModel.js";
import EventModel from "./models/EventModel.js";
import BookingModel from "./models/BookingModel.js";

dotenv.config();

const DEMO_PASSWORD = "Demo1234!";
const DEMO_USERS = {
  admin: { name: "Demo Admin", email: "admin@eventtix.demo", role: "System Admin" },
  organizer: { name: "Demo Organizer", email: "organizer@eventtix.demo", role: "Organizer" },
  user: { name: "Demo User", email: "user@eventtix.demo", role: "Standard User" },
};

const photo = (id) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1200&q=80`;

const PHOTOS = {
  festival: photo("1540039155733-5bb30b53aa14"),
  conference: photo("1505373877841-8d25f7d46678"),
  sport: photo("1461896836934-ffe607ba8211"),
  theater: photo("1503095396549-807759245b35"),
  audience: photo("1540575467063-178a50c2df87"),
  stage: photo("1531058020387-3be344556be6"),
  team: photo("1522071820081-009f0129c71c"),
  workspace: photo("1551818255-e6e10975bc17"),
};

// daysFromNow + hour give each event a date relative to when the seed runs.
const EVENTS = [
  { title: "Midnight Jazz Session", category: "Concert", daysFromNow: 4, hour: 21, location: "Blue Note Hall, Cairo", ticketPricing: 25, totalTickets: 250, sold: 212, image: PHOTOS.stage,
    description: "A late-night set of standards and new compositions from a five-piece ensemble. Doors open 30 minutes before the first set; seating is first come, first served." },
  { title: "Summer Sound Festival", category: "Concert", daysFromNow: 18, hour: 16, location: "Al-Azhar Park, Cairo", ticketPricing: 60, totalTickets: 3000, sold: 1850, image: PHOTOS.festival,
    description: "Two stages, twelve acts and food trucks from sunset until late. Ticket includes re-entry until 22:00." },
  { title: "Product Leaders Summit", category: "Conference", daysFromNow: 7, hour: 9, location: "Nile Ritz Ballroom, Cairo", ticketPricing: 120, totalTickets: 400, sold: 400, image: PHOTOS.conference,
    description: "A one-day summit on roadmaps, discovery and shipping, with keynotes, panels and small-group roundtables. Lunch and coffee included." },
  { title: "Frontend Engineering Day", category: "Conference", daysFromNow: 25, hour: 10, location: "GrEEK Campus, Downtown Cairo", ticketPricing: 45, totalTickets: 300, sold: 96, image: PHOTOS.audience,
    description: "Talks on React performance, design systems and accessibility, followed by an evening meetup." },
  { title: "Startup Pitch Night", category: "Conference", daysFromNow: 11, hour: 18, location: "AUC Tahrir Square, Cairo", ticketPricing: 0, totalTickets: 150, sold: 141, image: PHOTOS.team,
    description: "Ten early-stage teams pitch to a panel of investors. Free entry; registration required." },
  { title: "Intro to Ceramics", category: "Workshop", daysFromNow: 6, hour: 11, location: "Studio 4, Zamalek", ticketPricing: 35, totalTickets: 20, sold: 14, image: PHOTOS.workspace,
    description: "A hands-on beginner session covering wedging, centering and throwing on the wheel. All materials and firing included." },
  { title: "UX Writing Workshop", category: "Workshop", daysFromNow: 14, hour: 14, location: "Online (Zoom)", ticketPricing: 20, totalTickets: 60, sold: 22, image: PHOTOS.team,
    description: "Practical exercises on microcopy, error messages and onboarding flows. Recording shared with attendees." },
  { title: "New Photography Now", category: "Exhibition", daysFromNow: 9, hour: 12, location: "Townhouse Gallery, Cairo", ticketPricing: 10, totalTickets: 500, sold: 130, image: PHOTOS.audience,
    description: "A group show of twenty emerging photographers working across documentary, portrait and abstract forms." },
  { title: "Design Week Showcase", category: "Exhibition", daysFromNow: 30, hour: 11, location: "Cairo Design District", ticketPricing: 15, totalTickets: 800, sold: 75, image: PHOTOS.workspace,
    description: "Furniture, product and graphic design from studios across the region, with daily talks." },
  { title: "City Derby Night", category: "Sport", daysFromNow: 5, hour: 20, location: "Cairo International Stadium", ticketPricing: 15, totalTickets: 1000, sold: 993, image: PHOTOS.sport,
    description: "The season's biggest local derby under the lights. Gates open two hours before kick-off." },
  { title: "Sunrise 10K Run", category: "Sport", daysFromNow: 21, hour: 6, location: "New Capital Park", ticketPricing: 12, totalTickets: 600, sold: 240, image: PHOTOS.sport,
    description: "A flat, chip-timed 10K loop. Entry includes a race shirt, medal and breakfast at the finish." },
  { title: "Hamlet — Open-Air Theatre", category: "Other", daysFromNow: 16, hour: 19, location: "Cairo Opera House Garden", ticketPricing: 30, totalTickets: 350, sold: 120, image: PHOTOS.theater,
    description: "A modern-dress production of Shakespeare's tragedy, performed outdoors. Running time about three hours with one interval." },
  // Awaiting admin approval — shows up in Manage Events, not on the public site.
  { title: "Indie Game Jam", category: "Workshop", daysFromNow: 35, hour: 10, location: "Makers Hub, Maadi", ticketPricing: 25, totalTickets: 80, sold: 0, image: PHOTOS.workspace, status: "pending",
    description: "48 hours to build a game around a surprise theme. Teams of up to four." },
  // Already happened — useful for testing past-event states.
  { title: "Spring Book Fair", category: "Exhibition", daysFromNow: -20, hour: 10, location: "Egypt International Exhibition Center", ticketPricing: 5, totalTickets: 2000, sold: 1600, image: PHOTOS.audience,
    description: "Publishers, signings and readings across three halls." },
];

const isLocalUri = (uri) => /^mongodb:\/\/(localhost|127\.0\.0\.1|\[::1\])(:|\/|$)/.test(uri);

function eventDate(daysFromNow, hour) {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  d.setHours(hour, 0, 0, 0);
  return d;
}

async function upsertUser({ name, email, role }, passwordHash) {
  return UserModel.findOneAndUpdate(
    { email },
    { $set: { name, role, password: passwordHash } },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
}

async function seed() {
  const uri = process.env.MONGO_URI;
  if (!uri) throw new Error("MONGO_URI is not set");
  if (!isLocalUri(uri) && !process.argv.includes("--force")) {
    throw new Error(
      "MONGO_URI points at a remote database. Re-run with --force if you really want demo data there."
    );
  }

  await mongoose.connect(uri);
  console.log(`Connected to ${mongoose.connection.host}/${mongoose.connection.name}`);

  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);
  const admin = await upsertUser(DEMO_USERS.admin, passwordHash);
  const organizer = await upsertUser(DEMO_USERS.organizer, passwordHash);
  const user = await upsertUser(DEMO_USERS.user, passwordHash);

  // Replace the demo organizer's events and the demo user's bookings.
  const oldEvents = await EventModel.find({ organizer: organizer._id }, "_id");
  await BookingModel.deleteMany({
    $or: [{ user: user._id }, { event: { $in: oldEvents.map((e) => e._id) } }],
  });
  await EventModel.deleteMany({ organizer: organizer._id });

  const events = await EventModel.insertMany(
    EVENTS.map(({ daysFromNow, hour, sold, status, ...event }) => ({
      ...event,
      date: eventDate(daysFromNow, hour),
      remainingTickets: event.totalTickets - sold,
      status: status || "approved",
      organizer: organizer._id,
    }))
  );

  // A few bookings so My Bookings and analytics have data. These tickets come
  // out of each event's "sold" count above, so availability stays consistent.
  const byTitle = Object.fromEntries(events.map((e) => [e.title, e]));
  const bookings = [
    { title: "Midnight Jazz Session", tickets: 2, status: "confirmed" },
    { title: "Intro to Ceramics", tickets: 1, status: "confirmed" },
    { title: "Summer Sound Festival", tickets: 4, status: "pending" },
    { title: "Spring Book Fair", tickets: 2, status: "confirmed" },
  ];
  await BookingModel.insertMany(
    bookings.map(({ title, tickets, status }) => ({
      user: user._id,
      event: byTitle[title]._id,
      numberOfTicketsBooked: tickets,
      totalPrice: tickets * byTitle[title].ticketPricing,
      status,
    }))
  );

  console.log(`Seeded ${events.length} events and ${bookings.length} bookings.`);
  console.log(`Demo accounts (password: ${DEMO_PASSWORD}):`);
  for (const u of [admin, organizer, user]) console.log(`  ${u.role.padEnd(13)} ${u.email}`);
}

seed()
  .catch((error) => {
    console.error(`Seed failed: ${error.message}`);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
