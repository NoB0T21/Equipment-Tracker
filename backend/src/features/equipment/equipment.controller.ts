import type { Request, Response } from "express";
import type { createEquipmentBody } from "./equipment.validator.schema.js";
import { addEquipment } from "./equipment.service.js";
import { IEquipment } from "./equipment.type.js";

export const createEquipment = async (
  req: Request<Record<string, never>, unknown, createEquipmentBody>,
  res: Response,
) => {
  const {
    name, 
    description, 
    purchaseDate, 
    warrantyEndDate,
    vendor,
    category, 
    serialNumber, 
    status, 
    assigned_to, 
    location, 
    lastMaintenanceDate, 
    nextMaintenanceDate
  } = req.body;
  if (!name || !purchaseDate || !category || !serialNumber || !status) {
    return res.status(400).json({
      message: "All fields are required",
    });
  }
  try {
    const data: IEquipment = {
      name,
      description,
      purchaseDate,
      warrantyEndDate,
      vendor,
      category,
      serialNumber,
      status,
      assigned_to,
      location,
      lastMaintenanceDate,
      nextMaintenanceDate,
    };
    const result = await addEquipment(data);
    return res.status(201).json({
      message: "Equipment created successfully",
      data: result,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Internal server error",
    });
  }
}
