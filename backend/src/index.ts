import app from './app.js';
import dotenv from 'dotenv';
import http from "node:http";
import { closeWebSocketServer, initWebSocketServer } from './features/realtime/socket.js';

dotenv.config();

const PORT = Number(process.env.PORT) || 5000;
let server: http.Server | undefined;

const start = async () => {
  try {
    server = http.createServer(app);
    initWebSocketServer(server);
    server.listen({ port: PORT, host: '0.0.0.0' }, () => {
      console.log(`Backend server running at http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("Error during server startup:", err);
    process.exit(1);
  }
};

const shutdown = async (signal: string) => {
  try {
    console.log(`Received ${signal}. Starting graceful shutdown...`);

    await closeWebSocketServer();

    if (server) {
      await new Promise<void>((resolve, reject) => {
        server!.close((err) => (err ? reject(err) : resolve()));
      });
    }

    console.log("Server closed successfully");
    process.exit(0);
  } catch (err) {
    console.error("Error during shutdown !!", err);
    process.exit(1);
  }
};

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));

start();