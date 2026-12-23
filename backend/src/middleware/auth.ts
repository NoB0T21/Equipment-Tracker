import { UserPayload } from "../features/auth/types.js";
import { Request, Response, NextFunction } from "express"
import { verifyToken } from "../features/auth/utils.js";

declare global {
  namespace Express {
    interface Request {
      user?: UserPayload;
    }
  }
}

const auth = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const tokenStr = req.headers.cookie;
    if (!tokenStr || tokenStr === undefined) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized'
      })
    }
    const token: string | undefined = tokenStr
      .split(';')
      .map((s) => s.trim())
      .find((s) => s.startsWith('ARt325-JWT='))
      ?.split('=')[1];

    if (!token || token === undefined) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized'
      })
    }

    const user: UserPayload | null = await verifyToken(token);

    if (!user) return res.status(401).send({ success: false, message: "Invalid Authentication Token" });

    req.user = user;
    next();
  } catch (error) {
    console.log(error)
    return res.status(500).json({
      success: false,
      message: 'Internal Server Error'
    })
  }
}

export default auth;