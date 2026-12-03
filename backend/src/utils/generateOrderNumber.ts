import { Counter } from "../models/Counter.model";

export const generateOrderNumber = async (): Promise<string> => {
  const year = new Date().getFullYear();

  const counter = await Counter.findOneAndUpdate(
    { name: `order-${year}` },
    {
      $inc: { sequence: 1 },
    },
    {
      new: true,
      upsert: true,
      setDefaultsOnInsert: true,
    },
  );

  const sequence = String(counter.sequence).padStart(6, "0");

  return `HH-${year}-${sequence}`;
};