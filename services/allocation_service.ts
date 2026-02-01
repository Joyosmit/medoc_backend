import mongoose from "mongoose";
import Token, { IToken } from "../models/Token";

export const allocateToken = async (
  tokenData: {
    doctorId: string;
    slotId: string;
    priority: number;
    source: string;
  },
  slotCapacity: number,
) : Promise<any> => {
  const allocated = await Token.find({
    slotId: tokenData.slotId,
    status: "ALLOCATED",
  }).sort({ priority: -1, createdAt: 1 }); // worst priority first

  if (allocated.length < slotCapacity) {
    const token = await Token.create({ ...tokenData, status: "ALLOCATED" });
    return token;
  }

  const lowestPriorityToken = allocated[0]!;

  if (
    lowestPriorityToken.priority != null &&
    tokenData.priority < lowestPriorityToken.priority
  ) {
    // Displace
    await Token.findByIdAndUpdate(lowestPriorityToken._id, {
      status: "WAITLISTED",
    });

    const token = await Token.create({ ...tokenData, status: "ALLOCATED" });
    return token;
  }

  const token = await Token.create({ ...tokenData, status: "WAITLISTED" });
  return token;
};

export const handleCancellation = async (tokenId: string) => {
  const token = await Token.findByIdAndUpdate(tokenId, {
    status: "CANCELLED",
  });

  if (!token) return;

  const waitlisted = await Token.find({
    slotId: token.slotId,
    status: "WAITLISTED",
  }).sort({ priority: 1, createdAt: 1 });

  if (waitlisted.length > 0) {
    await Token.findByIdAndUpdate(waitlisted[0]._id, {
      status: "ALLOCATED",
    });
  }
};
