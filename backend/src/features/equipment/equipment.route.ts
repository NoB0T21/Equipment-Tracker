import express from "express";
import validator from "../../middleware/validator.js";
import auth from "../../middleware/auth.js";
import { createEquipmentSchema } from "./equipment.validator.schema.js";
import { createEquipment } from "./equipment.controller.js";

const equipmentRoute = express.Router();


equipmentRoute.post(
  '/',
  auth,
  validator(createEquipmentSchema),
  createEquipment
)

export default equipmentRoute;