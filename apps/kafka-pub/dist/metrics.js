"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.registry = exports.messagesSent = exports.connectionDuration = exports.totalConnections = exports.activeConnections = void 0;
const prom_client_1 = __importDefault(require("prom-client"));
prom_client_1.default.collectDefaultMetrics({ prefix: "kafka_pub_" });
exports.activeConnections = new prom_client_1.default.Gauge({
    name: "kafka_pub_ws_active_connections",
    help: "Number of currently active WebSocket connections",
    labelNames: ["room"],
});
exports.totalConnections = new prom_client_1.default.Counter({
    name: "kafka_pub_ws_connections_total",
    help: "Total WebSocket connections ever established",
    labelNames: ["room"],
});
exports.connectionDuration = new prom_client_1.default.Histogram({
    name: "kafka_pub_ws_connection_duration_seconds",
    help: "Duration of WebSocket connections in seconds",
    labelNames: ["room"],
    buckets: [5, 30, 60, 300, 600, 1800, 3600],
});
exports.messagesSent = new prom_client_1.default.Counter({
    name: "kafka_pub_messages_sent_total",
    help: "Total messages published to Kafka",
    labelNames: ["room"],
});
exports.registry = prom_client_1.default.register;
