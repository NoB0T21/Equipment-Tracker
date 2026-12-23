import type { Request, Response } from "express";
import { createUser, findUserByUserName } from "./user.service.js";
import { comparePassword, generateToken, hashPassword } from "./utils.js";
import { User, UserPayload } from "./types.js";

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

export const login = async (req: Request, res: Response) => {
    const { username, password } = req.body;
    if (!username || !password) {
        return res.status(400).json({
            message: "All fields are required",
        });
    }

    try {
        const user: User | null = await findUserByUserName(username);
        if (!user) {
            return res.status(401).json({
                message: "password or username invalid",
            });
        }

        const verify = await comparePassword(password, user.password)
        if(!verify) return res.status(401).json({
            message: "password or username invalid",
        })
        const userWithoutPassword:UserPayload = {
            id: user.id,
            username: user.username,
            created_at: user.created_at,
            updated_at: user.updated_at
        }

        const token = generateToken(userWithoutPassword, '7d')
        return res
            .status(201)
            .cookie('ARt325-JWT', token, { httpOnly: true, secure: true, maxAge: 7 * 24 * 60 * 60 * 1000 })
            .json({
                message: "User login successfully",
                user: userWithoutPassword,
            });
    } catch (error) {
        console.error("Register error:", error);
        return res.status(500).json({
            message: "Internal server error",
        });
    }
};

export const getSession = async (req: Request, res: Response) => {
    return res.status(200).json({
        authenticated: true,
        user: req.user,
    });
};

export const logout = async (req: Request, res: Response) => {
    try {
        res.clearCookie('ARt325-JWT');
        res.status(200).json({
            message: "User logged out successfully",
        });
    } catch (error) {
        return res.status(500).json({
            message: "Internal server error",
        });
    }
}