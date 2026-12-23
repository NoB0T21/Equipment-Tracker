export type SocketStatus = 'connecting' | 'live' | 'reconnecting' | 'disconnected';

export type EquipmentRealtimeEvent =
  | 'equipment:created'
  | 'equipment:updated'
  | 'equipment:deleted';

interface SocketMessage {
  event: EquipmentRealtimeEvent;
  data: unknown;
}

type StatusListener = (status: SocketStatus) => void;
type EventListener = (message: SocketMessage) => void;
type ReconnectListener = () => void;

const EQUIPMENT_EVENTS = new Set<EquipmentRealtimeEvent>([
  'equipment:created',
  'equipment:updated',
  'equipment:deleted',
]);

function getSocketUrl(): string {
  const apiUrl = import.meta.env.VITE_API_URL as string | undefined;
  if (apiUrl && /^https?:\/\//i.test(apiUrl)) {
    const parsed = new URL(apiUrl);
    const wsProtocol = parsed.protocol === 'https:' ? 'wss:' : 'ws:';
    return `${wsProtocol}//${parsed.host}/ws`;
  }
  const wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  return `${wsProtocol}//${window.location.host}/ws`;
}

let socket: WebSocket | null = null;
let status: SocketStatus = 'disconnected';
let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
let reconnectAttempt = 0;
let manualDisconnect = false;
let hasConnectedOnce = false;

const statusListeners = new Set<StatusListener>();
const eventListeners = new Set<EventListener>();
const reconnectListeners = new Set<ReconnectListener>();

function setStatus(next: SocketStatus) {
  status = next;
  for (const listener of statusListeners) {
    listener(next);
  }
}

function clearReconnectTimer() {
  if (reconnectTimer) {
    clearTimeout(reconnectTimer);
    reconnectTimer = null;
  }
}

function scheduleReconnect() {
  if (manualDisconnect || reconnectTimer) return;
  const delay = Math.min(1000 * 2 ** reconnectAttempt, 15_000);
  reconnectAttempt += 1;
  setStatus('reconnecting');
  reconnectTimer = setTimeout(() => {
    reconnectTimer = null;
    connectEquipmentSocket();
  }, delay);
}

export function connectEquipmentSocket(): void {
  if (socket && (socket.readyState === WebSocket.OPEN || socket.readyState === WebSocket.CONNECTING)) {
    return;
  }

  manualDisconnect = false;
  clearReconnectTimer();
  setStatus(hasConnectedOnce ? 'reconnecting' : 'connecting');

  const ws = new WebSocket(getSocketUrl());
  socket = ws;

  ws.onopen = () => {
    const isReconnect = hasConnectedOnce;
    hasConnectedOnce = true;
    reconnectAttempt = 0;
    setStatus('live');

    if (isReconnect) {
      for (const listener of reconnectListeners) {
        listener();
      }
    }
  };

  ws.onmessage = (event) => {
    try {
      const parsed = JSON.parse(event.data as string) as Partial<SocketMessage>;
      if (parsed.event && EQUIPMENT_EVENTS.has(parsed.event)) {
        for (const listener of eventListeners) {
          listener({ event: parsed.event, data: parsed.data });
        }
      }
    } catch {
      // Ignore malformed payloads
    }
  };

  ws.onerror = () => {
    // onclose handles cleanup and reconnect scheduling
  };

  ws.onclose = () => {
    if (socket === ws) {
      socket = null;
    }
    if (manualDisconnect) {
      setStatus('disconnected');
      return;
    }
    scheduleReconnect();
  };
}

export function disconnectEquipmentSocket(): void {
  manualDisconnect = true;
  hasConnectedOnce = false;
  reconnectAttempt = 0;
  clearReconnectTimer();

  if (socket) {
    socket.close(1000, 'User logged out');
    socket = null;
  }
  setStatus('disconnected');
}

export function subscribeSocketStatus(listener: StatusListener): () => void {
  statusListeners.add(listener);
  listener(status);
  return () => {
    statusListeners.delete(listener);
  };
}

export function subscribeEquipmentEvents(listener: EventListener): () => void {
  eventListeners.add(listener);
  return () => {
    eventListeners.delete(listener);
  };
}

export function subscribeSocketReconnect(listener: ReconnectListener): () => void {
  reconnectListeners.add(listener);
  return () => {
    reconnectListeners.delete(listener);
  };
}
