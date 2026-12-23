import express from "express";
import { getSession, login, logout, register } from "./user.controller.js";
import validator from "../../middleware/validator.js";
import { registerUserSchema } from "./user.validation.schema.js";
import auth from "../../middleware/auth.js";

const authRoute = express.Router();


authRoute.post(
  '/register',
  validator(registerUserSchema),
  register
)

authRoute.post(
  '/me',
  validator(registerUserSchema),
  login
)

authRoute.get(
  '/me',
  auth,
  getSession
)

authRoute.get(
  '/logout',
  auth,
  logout
)

export default authRoute;