import { Request, Response } from "express";
import { getPriority } from "../utils/priority";
import Slot from "../models/Slot";
import { allocateToken, handleCancellation } from "../services/allocation_service";
import mongoose from "mongoose";

export const createToken = async (req: Request, res: Response) => {
  const { doctorId, slotId, source } = req.body;

  const slot = await Slot.findById(slotId);
  if (!slot) {
    return res.status(404).json({ error: "Slot not found" });
  }

  const token = await allocateToken(
    {
      doctorId,
      slotId,
      source,
      priority: getPriority(source),
    },
    slot.capacity!,
  );

  res.json(token);
};

export const cancelToken = async (req: Request, res: Response) => {
  await handleCancellation(req.params.tokenId);
  res.json({ message: "Token cancelled" });
};

