import type { Request, Response } from "express";
import { createUser, findUserByUserName } from "./user.service.js";
import { generateToken, hashPassword } from "./utils.js";

export const register = async (req: Request, res: Response) => {
    const { username, password } = req.body;
    if (!username || !password) {
        return res.status(400).json({
            message: "All fields are required",
        });
    }

    try {
        const existingUser = await findUserByUserName(username);
        if (existingUser) {
            return res.status(409).json({
                message: "Username already exists",
            });
        }

        const hashedPassword = await hashPassword(password)
        const user = await createUser({ username, password: hashedPassword });
        const token = generateToken(user, '7d')
        return res
            .status(201)
            .cookie('ARt325-JWT', token, { httpOnly: true, secure: true, maxAge: 7 * 24 * 60 * 60 * 1000 })
            .json({
                message: "User registered successfully",
                user,
            });
    } catch (error) {
        console.error("Register error:", error);
        return res.status(500).json({
            message: "Internal server error",
        });
    }
};
