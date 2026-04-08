import client from "prom-client";

client.collectDefaultMetrics({ prefix: "kafka_pub_" });

export const activeConnections = new client.Gauge({
  name: "kafka_pub_ws_active_connections",
  help: "Number of currently active WebSocket connections",
  labelNames: ["room"],
});

export const totalConnections = new client.Counter({
  name: "kafka_pub_ws_connections_total",
  help: "Total WebSocket connections ever established",
  labelNames: ["room"],
});

export const connectionDuration = new client.Histogram({
  name: "kafka_pub_ws_connection_duration_seconds",
  help: "Duration of WebSocket connections in seconds",
  labelNames: ["room"],
  buckets: [5, 30, 60, 300, 600, 1800, 3600],
});

export const messagesSent = new client.Counter({
  name: "kafka_pub_messages_sent_total",
  help: "Total messages published to Kafka",
  labelNames: ["room"],
});

export const registry = client.register;
