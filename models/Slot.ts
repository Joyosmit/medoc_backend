import mongoose from "mongoose";

const SlotSchema = new mongoose.Schema({
  doctorId: { type: mongoose.Schema.Types.ObjectId, ref: "Doctor" },
  startTime: String, // "09:00"
  endTime: String,   // "10:00"
  capacity: Number
});

export default mongoose.model("Slot", SlotSchema);
