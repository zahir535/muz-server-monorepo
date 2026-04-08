import client from "prom-client";

client.collectDefaultMetrics({ prefix: "kafka_sub_" });

export const activeConnections = new client.Gauge({
  name: "kafka_sub_ws_active_connections",
  help: "Number of currently active WebSocket connections",
  labelNames: ["room"],
});

export const totalConnections = new client.Counter({
  name: "kafka_sub_ws_connections_total",
  help: "Total WebSocket connections ever established",
  labelNames: ["room"],
});

export const connectionDuration = new client.Histogram({
  name: "kafka_sub_ws_connection_duration_seconds",
  help: "Duration of WebSocket connections in seconds",
  labelNames: ["room"],
  buckets: [5, 30, 60, 300, 600, 1800, 3600],
});

export const uniqueUsers = new client.Gauge({
  name: "kafka_sub_ws_unique_users",
  help: "Number of unique userIds seen per room (since last restart)",
  labelNames: ["room"],
});

export const messagesDelivered = new client.Counter({
  name: "kafka_sub_messages_delivered_total",
  help: "Total messages delivered to WebSocket clients",
  labelNames: ["room"],
});

export const messagesDropped = new client.Counter({
  name: "kafka_sub_messages_dropped_total",
  help: "Messages skipped because target client socket was not open",
  labelNames: ["room"],
});

export const messageE2eLatency = new client.Histogram({
  name: "kafka_sub_message_e2e_latency_ms",
  help: "End-to-end latency from kafka-pub publish timestamp to kafka-sub delivery (ms)",
  labelNames: ["room"],
  buckets: [10, 25, 50, 100, 250, 500, 1000, 2000, 5000],
});

export const registry = client.register;
