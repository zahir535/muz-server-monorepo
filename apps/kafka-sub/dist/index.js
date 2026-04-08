"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const http_1 = __importDefault(require("http"));
const express_1 = __importDefault(require("express"));
const ws_1 = require("ws");
const kafka_1 = require("./setup/kafka");
const metrics_1 = require("./metrics");
const app = (0, express_1.default)();
app.use(express_1.default.json());
const server = http_1.default.createServer(app);
const wss = new ws_1.WebSocketServer({ server });
const rooms = new Map();
// Track unique userIds per room (userId comes in message payloads, not at connect time)
const roomUsers = new Map();
wss.on("connection", (ws, req) => {
    const roomId = new URL(req.url, "http://localhost").searchParams.get("room");
    const connectedAt = Date.now();
    if (!rooms.has(roomId))
        rooms.set(roomId, new Set());
    rooms.get(roomId).add(ws);
    metrics_1.activeConnections.inc({ room: roomId });
    metrics_1.totalConnections.inc({ room: roomId });
    ws.on("close", () => {
        rooms.get(roomId)?.delete(ws);
        metrics_1.activeConnections.dec({ room: roomId });
        metrics_1.connectionDuration.observe({ room: roomId }, (Date.now() - connectedAt) / 1000);
    });
});
app.get("/", (_req, res) => {
    return res.send("kafka-sub running");
});
app.get("/metrics", async (_req, res) => {
    res.set("Content-Type", metrics_1.registry.contentType);
    res.send(await metrics_1.registry.metrics());
});
const port = 5430;
server.listen(port, async () => {
    console.log(`Server listening on ${port}`);
    await (0, kafka_1.connectConsumer)();
    await (0, kafka_1.startConsuming)(({ roomId, userId, text, ts }) => {
        const clients = rooms.get(roomId);
        if (!clients)
            return;
        // Track unique users per room
        if (!roomUsers.has(roomId))
            roomUsers.set(roomId, new Set());
        const seen = roomUsers.get(roomId);
        seen.add(userId);
        metrics_1.uniqueUsers.set({ room: roomId }, seen.size);
        // Measure end-to-end latency using the ts field stamped by kafka-pub
        const latency = Date.now() - ts;
        metrics_1.messageE2eLatency.observe({ room: roomId }, latency);
        const payload = JSON.stringify({ userId, text, ts });
        for (const client of clients) {
            if (client.readyState === 1) {
                client.send(payload);
                metrics_1.messagesDelivered.inc({ room: roomId });
            }
            else {
                metrics_1.messagesDropped.inc({ room: roomId });
            }
        }
    });
});
process.on("SIGTERM", async () => {
    await kafka_1.consumer.disconnect();
    process.exit(0);
});
