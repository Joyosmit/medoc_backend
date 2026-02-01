# MedocHealth - OPD Token Management System

A sophisticated hospital Outpatient Department (OPD) token management system built with Express.js, TypeScript, and MongoDB. The system implements priority-based token allocation with automatic waitlist management and patient displacement logic.

## Overview

MedocHealth is a smart token allocation system designed for hospital OPDs that:
- **Allocates tokens** to patients based on priority levels
- **Manages slot capacity** for different doctors and time slots
- **Implements displacement logic** - higher priority patients can displace lower priority ones
- **Maintains an automatic waitlist** when slots are full
- **Handles cancellations** and promotes waitlisted patients automatically
- **Supports multiple sources**: Emergency, Paid Priority, Follow-up, Online, Walk-in

## Key Features

### Priority-Based Allocation
The system uses a 5-tier priority system:
1. **EMERGENCY** (Priority 1) - Highest priority, can displace all others
2. **PAID_PRIORITY** (Priority 2) - Premium patients
3. **FOLLOW_UP** (Priority 3) - Follow-up appointments
4. **ONLINE** (Priority 4) - Online bookings
5. **WALK_IN** (Priority 5) - Lowest priority walk-ins

### Smart Displacement Logic
- When a slot reaches capacity, incoming higher-priority patients can displace lower-priority ones
- Displaced patients are automatically moved to the waitlist
- When a patient cancels, the highest-priority waitlisted patient is promoted

### Token Status Management
Tokens can have the following statuses:
- `ALLOCATED` - Token is assigned to the slot
- `WAITLISTED` - Patient is on the waitlist
- `CANCELLED` - Token was cancelled
- `NO_SHOW` - Patient didn't show up
- `COMPLETED` - Consultation completed

## System Architecture

```
├── server.ts              # Application entry point
├── models/
│   ├── Doctors.ts        # Doctor schema (name, specialization)
│   ├── Slot.ts           # Slot schema (doctorId, time, capacity)
│   └── Token.ts          # Token schema (doctorId, slotId, source, priority, status)
├── controllers/
│   └── token_controller.ts   # Token creation & cancellation logic
├── services/
│   └── allocation_service.ts # Core allocation & displacement algorithm
├── routes/
│   └── token.ts          # API route definitions
├── utils/
│   └── priority.ts       # Priority mapping logic
├── seed/
│   └── seed.ts           # Database seeding script
└── simulation/
    └── simulate_day.ts   # Day simulation for testing
```

## Getting Started

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (running locally or remotely)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd medochealth
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

4. **Start MongoDB**
   ```bash
   # Make sure MongoDB is running on localhost:27017
   # Or update the connection string in server.ts
   ```

5. **Seed the database**
   ```bash
   npm run seed
   ```

   This will create:
   - 3 doctors (Dr. Alice, Dr. Bob, Dr. Carol)
   - 9 slots (3 time slots per doctor: 09:00-10:00, 10:00-11:00, 11:00-12:00)
   - Each slot has a capacity of 5 patients

## Usage

### Development Mode
```bash
npm run dev
```
Runs the server with nodemon for auto-restart on file changes.

### Build
```bash
npm run build
```
Compiles TypeScript to JavaScript in the `dist/` folder.

### Production
```bash
npm start
```
Runs the compiled JavaScript from `dist/`.

### Run Simulation
```bash
npm run simulate
```
Runs a full day simulation demonstrating the allocation logic across all doctors and slots.

## API Endpoints

### Create Token
**POST** `/tokens`

Creates a new token for a patient. The system automatically:
- Allocates to the slot if capacity is available
- Displaces lower-priority patients if slot is full and new patient has higher priority
- Adds to waitlist if slot is full and patient has lower/equal priority

**Request Body:**
```json
{
  "doctorId": "697d02cc2f812159618427ec",
  "slotId": "697d02cc2f812159618427f0",
  "source": "EMERGENCY"
}
```

**Response:**
```json
{
  "_id": "697d02cc2f812159618427f9",
  "doctorId": "697d02cc2f812159618427ec",
  "slotId": "697d02cc2f812159618427f0",
  "source": "EMERGENCY",
  "priority": 1,
  "status": "ALLOCATED",
  "createdAt": "2026-02-01T10:30:00.000Z"
}
```

**Valid Sources:** `EMERGENCY`, `PAID_PRIORITY`, `FOLLOW_UP`, `ONLINE`, `WALK_IN`

### Cancel Token
**POST** `/tokens/:tokenId/cancel`

Cancels a token and automatically promotes the highest-priority waitlisted patient for that slot.

**Response:**
```json
{
  "message": "Token cancelled"
}
```

## Testing with Simulation

The simulation script demonstrates the complete allocation logic:

```bash
npm run simulate
```

**Simulation Flow (per slot):**
1. Creates 5 WALK_IN tokens → All ALLOCATED (fills capacity)
2. Creates 1 more WALK_IN → WAITLISTED (slot full, same priority)
3. Creates 1 ONLINE token → ALLOCATED (displaces 1 WALK_IN)
4. Creates 1 PAID_PRIORITY → ALLOCATED (displaces ONLINE or WALK_IN)
5. Creates 1 EMERGENCY → ALLOCATED (displaces lower priority)

**Expected Output:**
```
OPD DAY SIMULATION (09:00-12:00)
==================================

Slot 09:00-10:00 | Doctor 697d02cc2f812159618427ec
------------------------------------------------
WALK_IN 1 → ALLOCATED
WALK_IN 2 → ALLOCATED
WALK_IN 3 → ALLOCATED
WALK_IN 4 → ALLOCATED
WALK_IN 5 → ALLOCATED
Extra WALK_IN → WAITLISTED
ONLINE → ALLOCATED (expect eviction)
PAID_PRIORITY → ALLOCATED (expect eviction)
EMERGENCY → ALLOCATED (forced eviction)
```

## Database Schema

### Doctor
```typescript
{
  name: String,
  specialization: String
}
```

### Slot
```typescript
{
  doctorId: ObjectId,        // Reference to Doctor
  startTime: String,         // "09:00"
  endTime: String,           // "10:00"
  capacity: Number           // Max tokens (e.g., 5)
}
```

### Token
```typescript
{
  doctorId: ObjectId,        // Reference to Doctor
  slotId: ObjectId,          // Reference to Slot
  source: String,            // "EMERGENCY" | "PAID_PRIORITY" | ...
  priority: Number,          // 1-5 (1 = highest)
  status: String,            // "ALLOCATED" | "WAITLISTED" | ...
  createdAt: Date            // Timestamp
}
```

## Allocation Algorithm

The system uses a sophisticated algorithm for token allocation:

1. **Check Current Capacity**
   - Count all ALLOCATED tokens for the slot
   - If under capacity → ALLOCATE directly

2. **Displacement Logic** (when at capacity)
   - Find the lowest-priority ALLOCATED token
   - If incoming priority < lowest priority:
     - Move lowest-priority token to WAITLISTED
     - ALLOCATE the new token
   - Else: Add new token to WAITLISTED

3. **Cancellation Handling**
   - Mark token as CANCELLED
   - Find highest-priority WAITLISTED token
   - Promote to ALLOCATED

4. **Priority Tiebreaker**
   - When priorities are equal, use FIFO (First In, First Out)
   - Earlier `createdAt` timestamp wins

## Technology Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **Language:** TypeScript
- **Database:** MongoDB with Mongoose ODM
- **Dev Tools:** 
  - Nodemon (auto-restart)
  - ts-node (TypeScript execution)
  - TypeScript Compiler

## Project Structure

```
medochealth/
├── controllers/          # Request handlers
│   └── token_controller.ts
├── models/              # Mongoose schemas
│   ├── Doctors.ts
│   ├── Slot.ts
│   └── Token.ts
├── routes/              # API route definitions
│   └── token.ts
├── services/            # Business logic
│   └── allocation_service.ts
├── simulation/          # Testing & demo
│   └── simulate_day.ts
├── seed/                # Database seeding
│   └── seed.ts
├── utils/               # Utility functions
│   └── priority.ts
├── dist/                # Compiled JavaScript (generated)
├── server.ts            # Entry point
├── package.json
├── tsconfig.json
├── nodemon.json
└── README.md
```

## Configuration

### TypeScript Configuration
The project uses strict TypeScript settings with ES2020 target and CommonJS modules.

### Nodemon Configuration
Auto-restarts on `.ts` file changes in the root directory.

### Database Connection
Default: `mongodb://localhost:27017/opd`
(Modify in [server.ts](server.ts#L10) or use environment variables)

## Use Cases

This system is ideal for:
- Hospital OPD management
- Clinic appointment systems
- Queue management with priority handling
- Resource allocation with displacement logic
- Any priority-based scheduling system

## Future Enhancements

Potential improvements:
- [ ] RESTful API for doctors and slots management
- [ ] Real-time notifications for status changes
- [ ] Patient authentication and profiles
- [ ] Doctor dashboard for viewing appointments
- [ ] Analytics and reporting
- [ ] SMS/Email notifications
- [ ] Time-based auto-cancellation for NO_SHOW
- [ ] Multi-day scheduling
- [ ] Slot availability checking endpoint
- [ ] Rate limiting and security middleware

## License

ISC

## Contributing

Contributions are welcome! Please follow these steps:
1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## Support

For issues or questions, please open an issue in the repository.

---

**Built for better healthcare management**