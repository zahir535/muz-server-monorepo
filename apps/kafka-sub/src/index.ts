import "dotenv/config";
import http from "http";
import express, { Request, Response } from "express";
import { WebSocketServer } from "ws";
import { connectConsumer, startConsuming, consumer } from "./setup/kafka";
import {
  activeConnections,
  totalConnections,
  connectionDuration,
  uniqueUsers,
  messagesDelivered,
  messagesDropped,
  messageE2eLatency,
  registry,
} from "./metrics";

const app = express();
app.use(express.json());
const server = http.createServer(app);
const wss = new WebSocketServer({ server });

const rooms = new Map<string, Set<any>>();

// Track unique userIds per room (userId comes in message payloads, not at connect time)
const roomUsers = new Map<string, Set<string>>();

wss.on("connection", (ws, req) => {
  const roomId: string = new URL(req.url, "http://localhost").searchParams.get("room");
  const connectedAt = Date.now();

  if (!rooms.has(roomId)) rooms.set(roomId, new Set());
  rooms.get(roomId).add(ws);

  activeConnections.inc({ room: roomId });
  totalConnections.inc({ room: roomId });

  ws.on("close", () => {
    rooms.get(roomId)?.delete(ws);
    activeConnections.dec({ room: roomId });
    connectionDuration.observe({ room: roomId }, (Date.now() - connectedAt) / 1000);
  });
});

app.get("/", (_req: Request, res: Response) => {
  return res.send("kafka-sub running");
});

app.get("/metrics", async (_req: Request, res: Response) => {
  res.set("Content-Type", registry.contentType);
  res.send(await registry.metrics());
});

const port = 5430;
server.listen(port, async () => {
  console.log(`Server listening on ${port}`);

  await connectConsumer();
  await startConsuming(({ roomId, userId, text, ts }) => {
    const clients = rooms.get(roomId);
    if (!clients) return;

    // Track unique users per room
    if (!roomUsers.has(roomId)) roomUsers.set(roomId, new Set());
    const seen = roomUsers.get(roomId)!;
    seen.add(userId);
    uniqueUsers.set({ room: roomId }, seen.size);

    // Measure end-to-end latency using the ts field stamped by kafka-pub
    const latency = Date.now() - ts;
    messageE2eLatency.observe({ room: roomId }, latency);

    const payload = JSON.stringify({ userId, text, ts });
    for (const client of clients) {
      if (client.readyState === 1) {
        client.send(payload);
        messagesDelivered.inc({ room: roomId });
      } else {
        messagesDropped.inc({ room: roomId });
      }
    }
  });
});

process.on("SIGTERM", async () => {
  await consumer.disconnect();
  process.exit(0);
});
