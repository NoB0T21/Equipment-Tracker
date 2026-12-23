import type { Catogry, EquipmentStatus } from "@prisma/client";
import type { Request, Response } from "express";
import type { createEquipmentBody, updateEquipmentBody } from "./equipment.validator.schema.js";
import {
  addEquipment,
  getEquipmentById,
  listEquipment,
  softDeleteEquipmentById,
  updateEquipmentById,
} from "./equipment.service.js";
import type { IEquipment } from "./equipment.type.js";
import { emitEquipmentEvent } from "../realtime/socket.js";

const VALID_CATEGORIES = new Set<Catogry>([
  "ROV",
  "THRUSTER",
  "CAMERA",
  "SENSOR",
  "BATTERY",
  "TETHER",
  "CONTROLLER",
  "OTHER",
]);

const VALID_STATUSES = new Set<EquipmentStatus>([
  "available",
  "in_use",
  "maintenance",
  "retired",
]);

export const getEquipmentList = async (req: Request, res: Response) => {
  const search = typeof req.query.search === "string" ? req.query.search.trim() : "";
  const rawType = typeof req.query.type === "string" ? req.query.type.trim() : "";
  const rawStatus = typeof req.query.status === "string" ? req.query.status.trim() : "";

  if (rawType && !VALID_CATEGORIES.has(rawType as Catogry)) {
    return res.status(400).json({ message: "Invalid equipment type filter" });
  }
  if (rawStatus && !VALID_STATUSES.has(rawStatus as EquipmentStatus)) {
    return res.status(400).json({ message: "Invalid equipment status filter" });
  }

  try {
    const data = await listEquipment({
      search: search || undefined,
      type: (rawType as Catogry) || undefined,
      status: (rawStatus as EquipmentStatus) || undefined,
    });
    return res.status(200).json({
      message: "Equipment list fetched successfully",
      data,
    });
  } catch (error) {
    console.error("List equipment error:", error);
    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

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
      updated_by: req.user?.id
    };
    const result = await addEquipment(data);
    emitEquipmentEvent("equipment:created", result);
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

export const getEquipment = async (
  req: Request<{ id: string }>,
  res: Response,
) => {
  const { id } = req.params;
  if (!id) {
    return res.status(400).json({ message: "Equipment id is required" });
  }

  try {
    const result = await getEquipmentById(id);
    if (!result) {
      return res.status(404).json({ message: "Equipment not found" });
    }
    return res.status(200).json({
      message: "Equipment fetched successfully",
      data: result,
    });
  } catch (error) {
    console.error("Get equipment error:", error);
    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

export const updateEquipment = async (
  req: Request<{ id: string }, unknown, updateEquipmentBody>,
  res: Response,
) => {
  const { id } = req.params;
  if (!id) {
    return res.status(400).json({ message: "Equipment id is required" });
  }

  try {
    const data = {...req.body, updated_by: req.user?.id}
    const result = await updateEquipmentById(id, data);
    emitEquipmentEvent("equipment:updated", result);
    return res.status(200).json({
      message: "Equipment updated successfully",
      data: result,
    });
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2025"
    ) {
      return res.status(404).json({ message: "Equipment not found" });
    }
    console.error("Update equipment error:", error);
    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

export const deleteEquipment = async (
  req: Request<{ id: string }>,
  res: Response,
) => {
  const { id } = req.params;
  if (!id) {
    return res.status(400).json({ message: "Equipment id is required" });
  }

  try {
    const result = await softDeleteEquipmentById(id, req.user?.id);
    emitEquipmentEvent("equipment:deleted", result);
    return res.status(200).json({
      message: "Equipment deleted successfully",
      data: result,
    });
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2025"
    ) {
      return res.status(404).json({ message: "Equipment not found" });
    }
    console.error("Delete equipment error:", error);
    return res.status(500).json({
      message: "Internal server error",
    });
  }
};
