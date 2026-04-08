import "dotenv/config";
import http from "http";
import express, { Request, Response } from "express";
import { WebSocketServer } from "ws";
import { connectConsumer, startConsuming, consumer } from "./setup/kafka";

const app = express();
app.use(express.json());
const server = http.createServer(app);
const wss = new WebSocketServer({ server });

const rooms = new Map();

wss.on("connection", (ws, req) => {
  const roomId: string = new URL(req.url, "http://localhost").searchParams.get(
    "room",
  );

  if (!rooms.has(roomId)) rooms.set(roomId, new Set());
  rooms.get(roomId).add(ws);

  ws.on("close", () => rooms.get(roomId)?.delete(ws));
});

app.get("/", (_req: Request, res: Response) => {
  return res.send("kafka-sub running");
});

const port = 5430;
server.listen(port, async () => {
  console.log(`Server listening on ${port}`);

  await connectConsumer();
  await startConsuming(({ roomId, userId, text, ts }) => {
    const clients = rooms.get(roomId);
    if (!clients) return;
    const payload = JSON.stringify({ userId, text, ts });
    for (const client of clients) {
      if (client.readyState === 1) client.send(payload);
    }
  });
});

process.on("SIGTERM", async () => {
  await consumer.disconnect();
  process.exit(0);
});
