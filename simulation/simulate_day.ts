// @ts-nocheck
import * as fs from "fs";
import * as path from "path";

const BASE_URL = "http://localhost:3000";

type DoctorSlots = {
  doctorId: string;
  name: string;
  slots: {
    slotId: string;
    label: string;
  }[];
};

type SeedData = {
  doctor1: DoctorSlots;
  doctor2: DoctorSlots;
  doctor3: DoctorSlots;
};

/**
 * Load doctor and slot IDs from seed-data.json
 */
function loadSeedData(): DoctorSlots[] {
  try {
    const seedFilePath = path.join(__dirname, "..", "seed", "seed-data.json");
    const seedDataRaw = fs.readFileSync(seedFilePath, "utf-8");
    const seedData: SeedData = JSON.parse(seedDataRaw);
    
    return [
      seedData.doctor1,
      seedData.doctor2,
      seedData.doctor3
    ];
  } catch (error) {
    console.error(" Failed to load seed data. Please run 'npm run seed' first.");
    console.error(error);
    process.exit(1);
  }
}

const doctors: DoctorSlots[] = loadSeedData();
console.log(" Loaded seed data successfully");

async function createToken(doctorId: string, slotId: string, source: string) {
  const res = await fetch(`${BASE_URL}/tokens`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ doctorId, slotId, source }),
  });
  
  const text = await res.text();

  
  if (!text) {
    return { status: res.status, data: null };
  }
  
  try {
    const data = JSON.parse(text);
    return { status: res.status, data };
  } catch (err) {
    console.error(`Failed to parse JSON: ${text}`);
    return { status: res.status, data: null };
  }
}

async function simulateSlot(doctorName: string, doctorId: string, slotId: string, label: string) {
  console.log(`\n Slot ${label} | ${doctorName} (${doctorId})`);
  console.log("------------------------------------------------");

  // Fill slot with LOW priority tokens
  for (let i = 1; i <= 5; i++) {
    const token = await createToken(doctorId, slotId, "WALK_IN");
    console.log(`WALK_IN ${i} → ${token.data.status}`);
  }

  // One more walk-in → should be WAITLISTED
  const extraWalkIn = await createToken(doctorId, slotId, "WALK_IN");
  console.log(`Extra WALK_IN → ${extraWalkIn.data.status}`);

  // Higher priority ONLINE → should kick out WALK_IN
  const online = await createToken(doctorId, slotId, "ONLINE");
  console.log(`ONLINE → ${online.data.status} (expect eviction)`);
  // Paid priority → kicks again
  const paid = await createToken(doctorId, slotId, "PAID_PRIORITY");
  console.log(`PAID_PRIORITY → ${paid.data.status} (expect eviction)`);

  // Emergency → always wins
  const emergency = await createToken(doctorId, slotId, "EMERGENCY");
  console.log(`🚑 EMERGENCY → ${emergency.data.status} (forced eviction)`);
}

async function simulateDay() {
  console.log("🏥 OPD DAY SIMULATION (09:00-12:00)");
  console.log("==================================");

  for (const doctor of doctors) {
    for (const slot of doctor.slots) {
      await simulateSlot(doctor.name, doctor.doctorId, slot.slotId, slot.label);
    }
  }

  console.log("\n Day simulation completed");
}

simulateDay().catch(console.error);
