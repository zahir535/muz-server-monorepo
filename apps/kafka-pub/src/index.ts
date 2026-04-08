import "dotenv/config";
import http from "http";
import express, { Request, Response } from "express";
import { WebSocketServer } from "ws";
import { sendMessage, connectProducer, producer } from "./setup/kafka";

const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server });

const rooms = new Map();

wss.on("connection", (ws, req) => {
  const roomId: string = new URL(req.url, "http://localhost").searchParams.get("room");

  if (!rooms.has(roomId)) rooms.set(roomId, new Set());
  rooms.get(roomId).add(ws);

  ws.on("message", async (raw: any) => {
    const { userId, text } = JSON.parse(raw);
    await sendMessage({ roomId, userId, text });
  });

  ws.on("close", () => rooms.get(roomId)?.delete(ws));
});

app.get("/", (_req: Request, res: Response) => {
  return res.send("kafka-pub running");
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
