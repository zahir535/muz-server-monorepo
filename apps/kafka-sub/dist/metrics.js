"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.registry = exports.messageE2eLatency = exports.messagesDropped = exports.messagesDelivered = exports.uniqueUsers = exports.connectionDuration = exports.totalConnections = exports.activeConnections = void 0;
const prom_client_1 = __importDefault(require("prom-client"));
prom_client_1.default.collectDefaultMetrics({ prefix: "kafka_sub_" });
exports.activeConnections = new prom_client_1.default.Gauge({
    name: "kafka_sub_ws_active_connections",
    help: "Number of currently active WebSocket connections",
    labelNames: ["room"],
});
exports.totalConnections = new prom_client_1.default.Counter({
    name: "kafka_sub_ws_connections_total",
    help: "Total WebSocket connections ever established",
    labelNames: ["room"],
});
exports.connectionDuration = new prom_client_1.default.Histogram({
    name: "kafka_sub_ws_connection_duration_seconds",
    help: "Duration of WebSocket connections in seconds",
    labelNames: ["room"],
    buckets: [5, 30, 60, 300, 600, 1800, 3600],
});
exports.uniqueUsers = new prom_client_1.default.Gauge({
    name: "kafka_sub_ws_unique_users",
    help: "Number of unique userIds seen per room (since last restart)",
    labelNames: ["room"],
});
exports.messagesDelivered = new prom_client_1.default.Counter({
    name: "kafka_sub_messages_delivered_total",
    help: "Total messages delivered to WebSocket clients",
    labelNames: ["room"],
});
exports.messagesDropped = new prom_client_1.default.Counter({
    name: "kafka_sub_messages_dropped_total",
    help: "Messages skipped because target client socket was not open",
    labelNames: ["room"],
});
exports.messageE2eLatency = new prom_client_1.default.Histogram({
    name: "kafka_sub_message_e2e_latency_ms",
    help: "End-to-end latency from kafka-pub publish timestamp to kafka-sub delivery (ms)",
    labelNames: ["room"],
    buckets: [10, 25, 50, 100, 250, 500, 1000, 2000, 5000],
});
exports.registry = prom_client_1.default.register;
