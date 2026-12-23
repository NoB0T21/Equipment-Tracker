import express from "express";
import { register } from "./user.controller.js";
import validator from "../../middleware/validator.js";
import { registerUserSchema } from "./user.validation.schema.js";

const authRoute = express.Router();


authRoute.post(
  '/register',
  validator(registerUserSchema),
  register
)

export default authRoute;