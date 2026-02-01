import mongoose from "mongoose";

const DoctorSchema = new mongoose.Schema({
  name: String,
  specialization: String
});

export default mongoose.model("Doctor", DoctorSchema);
