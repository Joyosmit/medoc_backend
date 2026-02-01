import mongoose from "mongoose";

export interface IToken {
    doctorId: mongoose.Types.ObjectId;
    slotId: mongoose.Types.ObjectId;
    source: string;
    priority: number;
    status: TokenStatus;
    createdAt: Date;
}

export type TokenStatus =
  | "ALLOCATED"
  | "WAITLISTED"
  | "CANCELLED"
  | "NO_SHOW"
  | "COMPLETED";

const TokenSchema = new mongoose.Schema({
  doctorId: mongoose.Schema.Types.ObjectId,
  slotId: mongoose.Schema.Types.ObjectId,
  source: String,
  priority: Number,
  status: String,
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model("Token", TokenSchema);
