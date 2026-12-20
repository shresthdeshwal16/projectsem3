# Hotel Room Booking Application (`MT2-LABEXAM`)

A Node.js, Express.js, and MongoDB practical examination project (**MT2 Lab Examination – Set H**) for managing hotel room types, availability, pricing, and front-desk operations.

The project consists of two independent parts:
- **Part A (`expressApp.js`)**: An Express.js REST API using ES6 modules and an in-memory JavaScript array (no database connection).
- **Part B (`hotel.mongodb.js`)**: MongoDB queries (`mongosh` / MongoDB Compass) for inserting, searching, updating, and bulk-modifying hotel room records in `hotelDB.rooms`.

---

## Technologies Used

- **Node.js** (ES6 Modules: `"type": "module"`)
- **Express.js** (`^5.3.0`)
- **MongoDB** (`mongosh` / MongoDB Compass)
- **Git & GitHub**

---

## Project Folder Structure

```text
MT2-LABEXAM/
├── package.json
├── package-lock.json
├── .gitignore
├── README.md
├── expressApp.js
├── hotel.mongodb.js
└── screenshots/
    ├── 02_homepage_html.png
    ├── 03_facilities_html.png
    ├── 04_get_all_rooms.png
    ├── 05_get_available_rooms.png
    ├── 09_error_unknown_route.png
    └── express_api_test_output.txt
```

---

## Installation Instructions

1. Open a terminal inside the `MT2-LABEXAM` project directory.
2. Install dependencies:
   ```bash
   npm install
   ```

---

## How to Start the Express Server (Part A)

Start the server on port `4500`:

```bash
npm start
```

Or run directly with Node.js:

```bash
node expressApp.js
```

For development auto-restart on file changes:

```bash
npm run dev
```

Expected console output:

```text
Express Server running at http://localhost:4500
```

---

## API Endpoints (Part A)

### HTML Endpoints

| Method | Endpoint | Description | Status Code |
| --- | --- | --- | --- |
| `GET` | `/` | Hotel welcome page (HTML) | `200` |
| `GET` | `/facilities` | Hotel name, check-in/out times, and guest facilities (HTML) | `200` |

### JSON Room Endpoints

| Method | Endpoint | Description | Status Codes |
| --- | --- | --- | --- |
| `GET` | `/rooms` | Get all rooms | `200` |
| `GET` | `/rooms/available` | Get rooms where `roomsLeft > 0` | `200` |
| `GET` | `/rooms/:id` | Get a single room by numeric `id` | `200`, `400`, `404` |
| `POST` | `/rooms` | Add a new room | `201`, `400`, `409` |
| `PUT` | `/rooms/:id` | Update room details (never changes `id`) | `200`, `400`, `404` |
| `DELETE` | `/rooms/:id` | Delete a room by `id` | `200`, `400`, `404` |

### Middleware & Error Handling

- **Request Logger**: Logs timestamp, HTTP method, and URL for every incoming request.
- **Unknown Route Handler (`404`)**: Returns JSON `{ "error": "Route not found", "method": "...", "url": "..." }`.
- **Invalid JSON Handler (`400`)**: Returns JSON `{ "error": "Invalid JSON in request body." }` when malformed JSON is sent.
- **Global Server Error Handler (`500`)**: Returns JSON `{ "error": "Internal Server Error", ... }` for unexpected server errors.

---

## Sample POST Request & Response

**Endpoint:** `POST http://localhost:4500/rooms`  
**Headers:** `Content-Type: application/json`

**Request Body:**

```json
{
  "id": 4,
  "name": "Premium Deluxe",
  "type": "Deluxe",
  "view": "City View",
  "pricePerNight": 4800,
  "roomsLeft": 3
}
```

**Expected Response (`201 Created`):**

```json
{
  "message": "Room added successfully",
  "room": {
    "id": 4,
    "name": "Premium Deluxe",
    "type": "Deluxe",
    "view": "City View",
    "pricePerNight": 4800,
    "roomsLeft": 3
  }
}
```

---

## Testing Instructions (Part A)

1. Start the server: `node expressApp.js`
2. Open a browser and visit:
   - `http://localhost:4500/`
   - `http://localhost:4500/facilities`
   - `http://localhost:4500/rooms`
   - `http://localhost:4500/rooms/available`
   - `http://localhost:4500/rooms/1`
3. Test `POST`, `PUT`, `DELETE`, and error cases in **Postman** or via `curl`:

```bash
# Add a room (201)
curl -X POST http://localhost:4500/rooms -H "Content-Type: application/json" -d "{\"id\":4,\"name\":\"Premium Deluxe\",\"type\":\"Deluxe\",\"view\":\"City View\",\"pricePerNight\":4800,\"roomsLeft\":3}"

# Update a room (200)
curl -X PUT http://localhost:4500/rooms/1 -H "Content-Type: application/json" -d "{\"pricePerNight\":2700,\"roomsLeft\":5}"

# Delete a room (200)
curl -X DELETE http://localhost:4500/rooms/4

# Test invalid JSON (400)
curl -X POST http://localhost:4500/rooms -H "Content-Type: application/json" -d "{bad json}"

# Test unknown route (404)
curl http://localhost:4500/unknown-route
```

---

## MongoDB Setup & Queries (Part B)

All MongoDB commands are written in `hotel.mongodb.js` for database `hotelDB` and collection `rooms`.

### Running in `mongosh` (Terminal)

1. Make sure your MongoDB server (`mongod`) is running locally.
2. Open `mongosh`:
   ```bash
   mongosh
   ```
3. Run the setup and queries from `hotel.mongodb.js` in order, or execute the file directly:
   ```bash
   mongosh --file hotel.mongodb.js
   ```

### Running in MongoDB Compass

1. Connect to your local MongoDB instance (`mongodb://localhost:27017`).
2. Open the embedded **Mongosh** shell at the bottom of MongoDB Compass (or open a MongoDB Playground).
3. Copy and run the **Setup** block first (`use("hotelDB")` + `db.rooms.insertMany([...])`).
4. Run **Q5 through Q9** sequentially:
   - **Q5 (New Room Type)**: Inserts `id: 7` (`Budget Single`) and queries all `Standard` rooms.
   - **Q6 (Budget Search)**: Projects only `name` and `pricePerNight` for rooms priced between `2500` and `5000` (inclusive).
   - **Q7 (Available Premium Rooms)**: Finds `Deluxe` and `Suite` rooms with `roomsLeft >= 1`, sorted by `pricePerNight` descending.
   - **Q8 (Season Rates)**: Increases `pricePerNight` of every `Suite` by `500`, and adds `"free-breakfast"` to `amenities` of room `id: 3` using `$addToSet`.
   - **Q9 (End-of-Day Room Update)**: Runs a single `bulkWrite()` with 4 ordered operations (insert `id: 8`, decrement `id: 1` `roomsLeft` by 1, upsert `id: 40` with `pricePerNight: 3200`, delete rooms with `roomsLeft: 0`).
