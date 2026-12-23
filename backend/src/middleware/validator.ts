import { Request, Response, NextFunction } from "express"
import z, { ZodSchema } from "zod";

const validator =
  <T>(schema: ZodSchema<T>) => 
  async (req:Request, res: Response, next:NextFunction) => {
    try {
      req.body = schema.parse(req.body);
      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        console.log("Validation error:", error.message);
        res.status(400).json({
          success: false,
          errors: error.flatten().fieldErrors,
        });
        return
      }
      res.status(500).json({
        success: false,
        message: "Validation error",
      });
    }
}

export default validator;