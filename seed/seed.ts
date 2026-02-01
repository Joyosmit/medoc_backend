import mongoose from "mongoose";
import Doctor from "../models/Doctor";
import Slot from "../models/Slot";
import Token from "../models/Token";
import * as fs from "fs";
import * as path from "path";

async function seed() {
  try {
    await mongoose.connect("mongodb://localhost:27017/opd");

    console.log("Connected to DB");

    // Clean existing data (optional but recommended)
    await Doctor.deleteMany({});
    await Slot.deleteMany({});
    await Token.deleteMany({});

    console.log("Cleared existing doctors and slots");

    // ---- Create Doctors ----
    const doctors = await Doctor.insertMany([
      {
        name: "Dr. Alice",
        specialization: "General Medicine"
      },
      {
        name: "Dr. Bob",
        specialization: "Orthopedics"
      },
      {
        name: "Dr. Carol",
        specialization: "Pediatrics"
      }
    ]);

    console.log("Doctors seeded");

    // ---- Create Slots ----
    const slotsToInsert = [];

    for (const doctor of doctors) {
      slotsToInsert.push(
        {
          doctorId: doctor._id,
          startTime: "09:00",
          endTime: "10:00",
          capacity: 5
        },
        {
          doctorId: doctor._id,
          startTime: "10:00",
          endTime: "11:00",
          capacity: 5
        },
        {
          doctorId: doctor._id,
          startTime: "11:00",
          endTime: "12:00",
          capacity: 5
        }
      );
    }

    const slots = await Slot.insertMany(slotsToInsert);

    console.log("Slots seeded");

    // ---- Save IDs to file ----
    const seedData = {
      doctor1: {
        doctorId: doctors[0]._id.toString(),
        name: "Dr. Alice",
        slots: [
          { slotId: slots[0]._id.toString(), label: "09:00-10:00" },
          { slotId: slots[1]._id.toString(), label: "10:00-11:00" },
          { slotId: slots[2]._id.toString(), label: "11:00-12:00" }
        ]
      },
      doctor2: {
        doctorId: doctors[1]._id.toString(),
        name: "Dr. Bob",
        slots: [
          { slotId: slots[3]._id.toString(), label: "09:00-10:00" },
          { slotId: slots[4]._id.toString(), label: "10:00-11:00" },
          { slotId: slots[5]._id.toString(), label: "11:00-12:00" }
        ]
      },
      doctor3: {
        doctorId: doctors[2]._id.toString(),
        name: "Dr. Carol",
        slots: [
          { slotId: slots[6]._id.toString(), label: "09:00-10:00" },
          { slotId: slots[7]._id.toString(), label: "10:00-11:00" },
          { slotId: slots[8]._id.toString(), label: "11:00-12:00" }
        ]
      }
    };

    const seedFilePath = path.join(__dirname, "..", "seed", "seed-data.json");
    fs.writeFileSync(seedFilePath, JSON.stringify(seedData, null, 2));

    console.log(`📄 Seed data saved to ${seedFilePath}`);
    console.log("✅ Seeding completed successfully");
    process.exit(0);
  } catch (error) {
    console.error("❌ Seeding failed", error);
    process.exit(1);
  }
}

seed();
