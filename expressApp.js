import express from "express";

const app = express();
const PORT = 4500;

// In-memory storage for Part A (no database connection required)
const rooms = [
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
    name: "Garden Suite",
    type: "Suite",
    view: "Garden View",
    pricePerNight: 7500,
    roomsLeft: 2
  }
];

// Helper to parse and validate positive integer route IDs
function parseRoomId(rawId) {
  const parsed = Number(rawId);
  if (!Number.isInteger(parsed) || parsed <= 0) {
    return null;
  }
  return parsed;
}

// Q4. Logging middleware: logs HTTP method and URL for every incoming request
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
  next();
});

// Parse incoming JSON request bodies
app.use(express.json());

// ==========================================
// Q1. HTML Responses
// ==========================================

app.get("/", (req, res) => {
  res.status(200).send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Grand Horizon Hotel - Room Booking</title>
  <style>
    body { font-family: Arial, sans-serif; margin: 40px; background: #f7f9fc; color: #1f2937; }
    .card { max-width: 720px; margin: auto; background: #ffffff; padding: 32px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0, 0, 0, 0.08); }
    h1 { color: #0f4c81; margin-top: 0; }
    .links { margin-top: 20px; }
    .links a { display: inline-block; margin-right: 12px; padding: 10px 16px; background: #0f4c81; color: #ffffff; text-decoration: none; border-radius: 6px; }
    .links a:hover { background: #0b3a63; }
  </style>
</head>
<body>
  <div class="card">
    <h1>Welcome to Grand Horizon Hotel</h1>
    <p>Experience comfort, elegance, and seamless hospitality in the heart of the city. Our Front-Desk Room Booking API helps staff manage room inventory, availability, and rates effortlessly.</p>
    <p>Use our web endpoints to explore hotel facilities or inspect live room availability.</p>
    <div class="links">
      <a href="/facilities">View Hotel Facilities</a>
      <a href="/rooms">View All Rooms (JSON)</a>
      <a href="/rooms/available">View Available Rooms (JSON)</a>
    </div>
  </div>
</body>
</html>`);
});

app.get("/facilities", (req, res) => {
  res.status(200).send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Facilities - Grand Horizon Hotel</title>
  <style>
    body { font-family: Arial, sans-serif; margin: 40px; background: #f7f9fc; color: #1f2937; }
    .card { max-width: 720px; margin: auto; background: #ffffff; padding: 32px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0, 0, 0, 0.08); }
    h1 { color: #0f4c81; margin-top: 0; }
    .timings { background: #eef4fb; padding: 14px 18px; border-radius: 6px; margin-bottom: 20px; }
    ul { line-height: 1.8; }
    a { color: #0f4c81; text-decoration: none; font-weight: bold; }
  </style>
</head>
<body>
  <div class="card">
    <h1>Grand Horizon Hotel - Facilities</h1>
    <div class="timings">
      <p><strong>Check-in Time:</strong> 2:00 PM</p>
      <p><strong>Check-out Time:</strong> 11:00 AM</p>
    </div>
    <h2>Available Guest Facilities</h2>
    <ul>
      <li>24/7 Front Desk &amp; Concierge Service</li>
      <li>Complimentary High-Speed Wi-Fi</li>
      <li>Rooftop Swimming Pool &amp; Fitness Center</li>
      <li>Multi-Cuisine Restaurant &amp; Complimentary Breakfast</li>
      <li>Free Valet Parking &amp; Airport Shuttle</li>
      <li>Conference &amp; Business Lounge</li>
    </ul>
    <p><a href="/">&larr; Back to Welcome Page</a></p>
  </div>
</body>
</html>`);
});

// ==========================================
// Q2. JSON Responses
// ==========================================

// Return all rooms
app.get("/rooms", (req, res) => {
  res.status(200).json(rooms);
});

// Return only rooms with roomsLeft > 0 (must be defined BEFORE /rooms/:id)
app.get("/rooms/available", (req, res) => {
  const availableRooms = rooms.filter((room) => room.roomsLeft > 0);
  res.status(200).json(availableRooms);
});

// Return a single room by ID
app.get("/rooms/:id", (req, res) => {
  const roomId = parseRoomId(req.params.id);
  if (roomId === null) {
    return res.status(400).json({ error: "Invalid room ID. ID must be a positive integer." });
  }

  const room = rooms.find((item) => item.id === roomId);
  if (!room) {
    return res.status(404).json({ error: `Room with id ${roomId} not found.` });
  }

  return res.status(200).json(room);
});

// ==========================================
// Q3. Add, Update and Delete Rooms
// ==========================================

// Add a new room
app.post("/rooms", (req, res) => {
  const { id, name, type, view, pricePerNight, roomsLeft } = req.body ?? {};

  // Validate presence of all required fields (careful with 0 values for numeric fields)
  if (
    id === undefined ||
    id === null ||
    !name ||
    typeof name !== "string" ||
    !name.trim() ||
    !type ||
    typeof type !== "string" ||
    !type.trim() ||
    !view ||
    typeof view !== "string" ||
    !view.trim() ||
    pricePerNight === undefined ||
    pricePerNight === null ||
    roomsLeft === undefined ||
    roomsLeft === null
  ) {
    return res.status(400).json({
      error: "All fields (id, name, type, view, pricePerNight, roomsLeft) are required."
    });
  }

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({
      error: "Field 'id' must be a positive integer."
    });
  }

  if (typeof pricePerNight !== "number" || Number.isNaN(pricePerNight) || pricePerNight <= 0) {
    return res.status(400).json({
      error: "Field 'pricePerNight' must be a positive number."
    });
  }

  if (!Number.isInteger(roomsLeft) || roomsLeft < 0) {
    return res.status(400).json({
      error: "Field 'roomsLeft' must be a non-negative integer."
    });
  }

  const existingRoom = rooms.find((item) => item.id === id);
  if (existingRoom) {
    return res.status(409).json({
      error: `Room with id ${id} already exists.`
    });
  }

  const newRoom = {
    id,
    name: name.trim(),
    type: type.trim(),
    view: view.trim(),
    pricePerNight,
    roomsLeft
  };

  rooms.push(newRoom);

  return res.status(201).json({
    message: "Room added successfully",
    room: newRoom
  });
});

// Update an existing room without allowing the ID to change
app.put("/rooms/:id", (req, res) => {
  const roomId = parseRoomId(req.params.id);
  if (roomId === null) {
    return res.status(400).json({ error: "Invalid room ID. ID must be a positive integer." });
  }

  const roomIndex = rooms.findIndex((item) => item.id === roomId);
  if (roomIndex === -1) {
    return res.status(404).json({ error: `Room with id ${roomId} not found.` });
  }

  const { name, type, view, pricePerNight, roomsLeft } = req.body ?? {};

  if (name !== undefined && (typeof name !== "string" || !name.trim())) {
    return res.status(400).json({ error: "Field 'name' must be a non-empty string." });
  }

  if (type !== undefined && (typeof type !== "string" || !type.trim())) {
    return res.status(400).json({ error: "Field 'type' must be a non-empty string." });
  }

  if (view !== undefined && (typeof view !== "string" || !view.trim())) {
    return res.status(400).json({ error: "Field 'view' must be a non-empty string." });
  }

  if (
    pricePerNight !== undefined &&
    (typeof pricePerNight !== "number" || Number.isNaN(pricePerNight) || pricePerNight <= 0)
  ) {
    return res.status(400).json({ error: "Field 'pricePerNight' must be a positive number." });
  }

  if (roomsLeft !== undefined && (!Number.isInteger(roomsLeft) || roomsLeft < 0)) {
    return res.status(400).json({ error: "Field 'roomsLeft' must be a non-negative integer." });
  }

  const existingRoom = rooms[roomIndex];

  // Explicitly preserve existingRoom.id so the ID can never be changed
  const updatedRoom = {
    id: existingRoom.id,
    name: name !== undefined ? name.trim() : existingRoom.name,
    type: type !== undefined ? type.trim() : existingRoom.type,
    view: view !== undefined ? view.trim() : existingRoom.view,
    pricePerNight: pricePerNight !== undefined ? pricePerNight : existingRoom.pricePerNight,
    roomsLeft: roomsLeft !== undefined ? roomsLeft : existingRoom.roomsLeft
  };

  rooms[roomIndex] = updatedRoom;

  return res.status(200).json({
    message: "Room updated successfully",
    room: updatedRoom
  });
});

// Delete an existing room
app.delete("/rooms/:id", (req, res) => {
  const roomId = parseRoomId(req.params.id);
  if (roomId === null) {
    return res.status(400).json({ error: "Invalid room ID. ID must be a positive integer." });
  }

  const roomIndex = rooms.findIndex((item) => item.id === roomId);
  if (roomIndex === -1) {
    return res.status(404).json({ error: `Room with id ${roomId} not found.` });
  }

  const [deletedRoom] = rooms.splice(roomIndex, 1);

  return res.status(200).json({
    message: "Room deleted successfully",
    room: deletedRoom
  });
});

// ==========================================
// Q4. Error Handling Middleware
// ==========================================

// 404 handler for any unknown route
app.use((req, res) => {
  res.status(404).json({
    error: "Route not found",
    method: req.method,
    url: req.originalUrl
  });
});

// Global error-handling middleware: handles invalid JSON (400) and other server errors (500)
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({
      error: "Invalid JSON in request body."
    });
  }

  console.error("Server error:", err);
  return res.status(500).json({
    error: "Internal Server Error",
    message: err.message || "An unexpected error occurred."
  });
});

app.listen(PORT, () => {
  console.log(`Express Server running at http://localhost:${PORT}`);
});
