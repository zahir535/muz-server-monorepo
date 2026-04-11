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
const server = http_1.default.createServer(app);
const wss = new ws_1.WebSocketServer({ server });
const rooms = new Map();
wss.on("connection", (ws, req) => {
    const roomId = new URL(req.url, "http://localhost").searchParams.get("room");
    const connectedAt = Date.now();
    if (!rooms.has(roomId))
        rooms.set(roomId, new Set());
    rooms.get(roomId).add(ws);
    metrics_1.activeConnections.inc({ room: roomId });
    metrics_1.totalConnections.inc({ room: roomId });
    ws.on("message", async (raw) => {
        const { userId, text } = JSON.parse(raw);
        await (0, kafka_1.sendMessage)({ roomId, userId, text });
        metrics_1.messagesSent.inc({ room: roomId });
    });
    ws.on("close", () => {
        rooms.get(roomId)?.delete(ws);
        metrics_1.activeConnections.dec({ room: roomId });
        metrics_1.connectionDuration.observe({ room: roomId }, (Date.now() - connectedAt) / 1000);
    });
});
app.get("/", (_req, res) => {
    return res.send("kafka-pub running");
});
app.get("/metrics", async (_req, res) => {
    res.set("Content-Type", metrics_1.registry.contentType);
    res.send(await metrics_1.registry.metrics());
});
const port = 8080;
server.listen(port, () => {
    console.log(`Server listening on ${port}`);
    (0, kafka_1.connectProducer)().catch((err) => {
        console.error("Failed to connect Kafka producer:", err.message);
        process.exit(1);
    });
});
process.on("SIGTERM", async () => {
    await kafka_1.producer.disconnect();
    process.exit(0);
});
