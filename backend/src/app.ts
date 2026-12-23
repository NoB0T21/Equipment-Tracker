import express from "express";
import dotenv from 'dotenv';
dotenv.config();
import cors from 'cors';
import authRoute from "./features/auth/user.route.js";
import equipmentRoute from "./features/equipment/equipment.route.js";

const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';
const app = express();

app.use(express.json());
app.use(express.urlencoded({extended: true}));
app.use(
  cors({
    origin: CLIENT_URL,
    credentials: true,
  }),
);

app.use('/api/auth',authRoute);
app.use('/api/equipment',equipmentRoute);
app.get('/api/health',(req,res) => {
    res.status(200).json({message: 'OK'})
})

export default app;