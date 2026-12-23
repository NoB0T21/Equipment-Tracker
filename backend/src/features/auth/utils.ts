import bcrypt from "bcrypt";
import { UserPayload } from "./types.js";
import jwt from "jsonwebtoken";

export async function hashPassword(password: string) {
  const salt = await bcrypt.genSalt(10);
  const hash = await bcrypt.hash(password, salt);
  return hash;
}

export async function comparePassword(password:string, hash: string) {
    return await bcrypt.compare(password, hash);
}

export function generateToken (user: UserPayload, expiry: any) {
    const secret = (process.env.JWT_PRIVATE_KEY as string).replace(/\\n/g, '\n');
    try {
        return jwt.sign(
            user,
            secret,
            {
              algorithm: 'RS256', 
              expiresIn: expiry,
            }
        )
    } catch (error) {
        throw Error("Failed to Generate Token");
    }
}

export function verifyToken (token:string) {
    const secret = (process.env.JWT_PUBLIC_KEY as string).replace(/\\n/g, '\n');
    try {
        const d = jwt.verify(
          token,
          secret,
          {algorithms: ["RS256"]}
        ) as UserPayload;
        return d;
    } catch (error) {
        return null;
    }
}