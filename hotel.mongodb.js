// ============================================================
// Part B: MongoDB Queries for Hotel Room Booking Application
// Database: hotelDB
// Collection: rooms
// Run in mongosh or MongoDB Compass Playground in order.
// ============================================================

// Switch to hotelDB database
use("hotelDB");

// ============================================================
// Setup: Insert Initial 6 Room Records
// (Uncomment the drop line below if re-running from scratch)
// ============================================================
// db.rooms.drop();

db.rooms.insertMany([
  {
    id: 1,
    name: "Cozy Standard",
    type: "Standard",
    view: "City View",
    pricePerNight: 2500,
    roomsLeft: 6
  },
  {
    id: 2,
    name: "Royal Deluxe",
    type: "Deluxe",
    view: "Sea View",
    pricePerNight: 4500,
    roomsLeft: 0
  },
  {
    id: 3,
    name: "Garden Standard",
    type: "Standard",
    view: "Garden View",
    pricePerNight: 2800,
    roomsLeft: 4
  },
  {
    id: 4,
    name: "Ocean Deluxe",
    type: "Deluxe",
    view: "Sea View",
    pricePerNight: 5200,
    roomsLeft: 2
  },
  {
    id: 5,
    name: "Presidential Suite",
    type: "Suite",
    view: "City View",
    pricePerNight: 9000,
    roomsLeft: 1
  },
  {
    id: 6,
    name: "Family Suite",
    type: "Suite",
    view: "Garden View",
    pricePerNight: 7500,
    roomsLeft: 0
  }
]);

// ============================================================
// Q5. New Room Type
// Insert Budget Single (id: 7) and display all Standard rooms.
// ============================================================
db.rooms.insertOne({
  id: 7,
  name: "Budget Single",
  type: "Standard",
  view: "City View",
  pricePerNight: 1800,
  roomsLeft: 10
});

db.rooms.find({ type: "Standard" });

// ============================================================
// Q6. Budget Search
// Display only name and pricePerNight for rooms priced 2500 to 5000 (inclusive).
// ============================================================
db.rooms.find(
  { pricePerNight: { $gte: 2500, $lte: 5000 } },
  { _id: 0, name: 1, pricePerNight: 1 }
);

// ============================================================
// Q7. Available Premium Rooms
// Find Deluxe and Suite rooms with roomsLeft >= 1, sorted by pricePerNight descending.
// ============================================================
db.rooms.find({
  type: { $in: ["Deluxe", "Suite"] },
  roomsLeft: { $gte: 1 }
}).sort({ pricePerNight: -1 });

// ============================================================
// Q8. Season Rates
// Increase pricePerNight of every Suite by 500,
// then add "free-breakfast" to amenities of room id 3 without duplicates.
// ============================================================
db.rooms.updateMany(
  { type: "Suite" },
  { $inc: { pricePerNight: 500 } }
);

db.rooms.updateOne(
  { id: 3 },
  { $addToSet: { amenities: "free-breakfast" } }
);

// ============================================================
// Q9. End-of-Day Room Update
// Single bulkWrite() executing 4 operations in exact order:
// 1. Insert room id 8
// 2. Reduce roomsLeft of room id 1 by 1
// 3. Upsert room id 40 with pricePerNight 3200
// 4. Delete all rooms with roomsLeft equal to 0
// ============================================================
db.rooms.bulkWrite([
  {
    insertOne: {
      document: {
        id: 8,
        name: "Executive Corner",
        type: "Deluxe",
        view: "City View",
        pricePerNight: 5800,
        roomsLeft: 3
      }
    }
  },
  {
    updateOne: {
      filter: { id: 1 },
      update: { $inc: { roomsLeft: -1 } }
    }
  },
  {
    updateOne: {
      filter: { id: 40 },
      update: { $set: { pricePerNight: 3200 } },
      upsert: true
    }
  },
  {
    deleteMany: {
      filter: { roomsLeft: 0 }
    }
  }
]);
