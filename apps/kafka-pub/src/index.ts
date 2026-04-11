import "dotenv/config";
import http from "http";
import express, { Request, Response } from "express";
import { WebSocketServer } from "ws";
import { sendMessage, connectProducer, producer } from "./setup/kafka";
import {
  activeConnections,
  totalConnections,
  connectionDuration,
  messagesSent,
  registry,
} from "./metrics";

const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server });

const rooms = new Map();

wss.on("connection", (ws, req) => {
  const roomId: string = new URL(req.url, "http://localhost").searchParams.get("room");
  const connectedAt = Date.now();

  if (!rooms.has(roomId)) rooms.set(roomId, new Set());
  rooms.get(roomId).add(ws);

  activeConnections.inc({ room: roomId });
  totalConnections.inc({ room: roomId });

  ws.on("message", async (raw: any) => {
    const { userId, text } = JSON.parse(raw);
    await sendMessage({ roomId, userId, text });
    messagesSent.inc({ room: roomId });
  });

  ws.on("close", () => {
    rooms.get(roomId)?.delete(ws);
    activeConnections.dec({ room: roomId });
    connectionDuration.observe({ room: roomId }, (Date.now() - connectedAt) / 1000);
  });
});

app.get("/", (_req: Request, res: Response) => {
  return res.send("kafka-pub running");
});

app.get("/metrics", async (_req: Request, res: Response) => {
  res.set("Content-Type", registry.contentType);
  res.send(await registry.metrics());
});

const port = 8080;
server.listen(port, () => {
  console.log(`Server listening on ${port}`);
  connectProducer().catch((err) => {
    console.error("Failed to connect Kafka producer:", err.message);
    process.exit(1);
  });
});

process.on("SIGTERM", async () => {
  await producer.disconnect();
  process.exit(0);
});
