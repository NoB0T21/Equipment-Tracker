import express from "express";
import validator from "../../middleware/validator.js";
import auth from "../../middleware/auth.js";
import { createEquipmentSchema, updateEquipmentSchema } from "./equipment.validator.schema.js";
import { createEquipment, deleteEquipment, getEquipment, updateEquipment } from "./equipment.controller.js";

const equipmentRoute = express.Router();


equipmentRoute.post(
  '/',
  auth,
  validator(createEquipmentSchema),
  createEquipment
)

equipmentRoute.get(
  '/:id',
  auth,
  getEquipment
)

equipmentRoute.patch(
  '/:id',
  auth,
  validator(updateEquipmentSchema),
  updateEquipment
)

equipmentRoute.delete(
  '/:id',
  auth,
  deleteEquipment
)

export default equipmentRoute;