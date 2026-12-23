import type http from 'node:http';
import type { IncomingMessage } from 'node:http';
import { WebSocket, WebSocketServer } from 'ws';
import type { UserPayload } from '../auth/types.js';
import { verifyToken } from '../auth/utils.js';

export type EquipmentRealtimeEvent =
  | 'equipment:created'
  | 'equipment:updated'
  | 'equipment:deleted';

interface AuthenticatedWebSocket extends WebSocket {
  user?: UserPayload;
  isAlive?: boolean;
}

let wss: WebSocketServer | null = null;
let heartbeatTimer: NodeJS.Timeout | null = null;

function getAllowedOrigins(): string[] {
  const raw = process.env.CLIENT_URL || 'http://localhost:5173';
  return raw
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
}

function isOriginAllowed(req: IncomingMessage): boolean {
  const origin = req.headers.origin;
  if (!origin) return false;
  return getAllowedOrigins().includes(origin);
}

function extractAuthCookie(req: IncomingMessage): string | undefined {
  const cookieHeader = req.headers.cookie;
  if (!cookieHeader) return undefined;

  const entry = cookieHeader
    .split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith('ARt325-JWT='));

  if (!entry) return undefined;
  const rawValue = entry.slice('ARt325-JWT='.length);
  return rawValue ? decodeURIComponent(rawValue) : undefined;
}

export function initWebSocketServer(server: http.Server): WebSocketServer {
  wss = new WebSocketServer({ noServer: true });

  server.on('upgrade', (request, socket, head) => {
    const pathname = new URL(request.url || '/', 'http://localhost').pathname;
    if (pathname !== '/ws') {
      socket.destroy();
      return;
    }

    if (!isOriginAllowed(request)) {
      socket.write('HTTP/1.1 403 Forbidden\r\n\r\n');
      socket.destroy();
      return;
    }

    const token = extractAuthCookie(request);
    const user = token ? verifyToken(token) : null;
    if (!user) {
      socket.write('HTTP/1.1 401 Unauthorized\r\n\r\n');
      socket.destroy();
      return;
    }

    wss!.handleUpgrade(request, socket, head, (ws) => {
      const client = ws as AuthenticatedWebSocket;
      client.user = user;
      client.isAlive = true;
      wss!.emit('connection', client, request);
    });
  });

  wss.on('connection', (ws: AuthenticatedWebSocket) => {
    ws.isAlive = true;
    ws.on('pong', () => {
      ws.isAlive = true;
    });
  });

  heartbeatTimer = setInterval(() => {
    if (!wss) return;
    for (const client of wss.clients as Set<AuthenticatedWebSocket>) {
      if (client.isAlive === false) {
        client.terminate();
        continue;
      }
      client.isAlive = false;
      client.ping();
    }
  }, 30_000);

  return wss;
}

export function emitEquipmentEvent(
  event: EquipmentRealtimeEvent,
  data: unknown,
): void {
  if (!wss) return;

  const payload = JSON.stringify({ event, data });
  for (const client of wss.clients) {
    if (client.readyState === WebSocket.OPEN) {
      client.send(payload);
    }
  }
}

export async function closeWebSocketServer(): Promise<void> {
  if (heartbeatTimer) {
    clearInterval(heartbeatTimer);
    heartbeatTimer = null;
  }

  if (!wss) return;

  for (const client of wss.clients) {
    client.terminate();
  }

  await new Promise<void>((resolve) => {
    wss!.close(() => resolve());
  });
  wss = null;
}
