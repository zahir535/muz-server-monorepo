/**
 * load-test.ts
 *
 * Stress-tests kafka-pub by opening many concurrent WebSocket connections
 * across multiple rooms and sending messages at a steady rate.
 *
 * Usage:
 *   yarn workspace scripts load-test
 *
 * Tune via env vars:
 *   USERS=100        number of concurrent users     (default: 50)
 *   ROOMS=5          number of distinct rooms        (default: 5)
 *   MESSAGES=20      messages per user               (default: 20)
 *   INTERVAL_MS=200  ms between each user's messages (default: 200)
 *
 * Prerequisites: kafka-pub running on ws://localhost:8080
 */

import WebSocket from "ws";

const PUB_URL = "ws://localhost:8080";

const USERS = parseInt(process.env.USERS ?? "500", 10);
const ROOMS = parseInt(process.env.ROOMS ?? "20", 10);
const MESSAGES = parseInt(process.env.MESSAGES ?? "80", 10);
const INTERVAL_MS = parseInt(process.env.INTERVAL_MS ?? "100", 10);

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function openSocket(url: string): Promise<WebSocket> {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(url);
    ws.once("open", () => resolve(ws));
    ws.once("error", reject);
  });
}

async function runUser(userId: string, room: string): Promise<void> {
  let ws: WebSocket;
  try {
    ws = await openSocket(`${PUB_URL}?room=${room}`);
  } catch (err: any) {
    console.error(`[${userId}] failed to connect: ${err.message}`);
    return;
  }

  for (let i = 0; i < MESSAGES; i++) {
    if (ws.readyState !== WebSocket.OPEN) break;
    ws.send(
      JSON.stringify({ userId, text: `message ${i + 1} of ${MESSAGES}` }),
    );
    await sleep(INTERVAL_MS);
  }

  ws.close();
}

async function main(): Promise<void> {
  console.log(
    `Load test: ${USERS} users × ${MESSAGES} messages across ${ROOMS} rooms (${INTERVAL_MS}ms interval)\n`,
  );

  const startTime = Date.now();

  const tasks = Array.from({ length: USERS }, (_, i) => {
    const userId = `load-user-${i + 1}`;
    const room = `load-room-${(i % ROOMS) + 1}`;
    return runUser(userId, room);
  });

  await Promise.all(tasks);

  const elapsed = ((Date.now() - startTime) / 1000).toFixed(2);
  const total = USERS * MESSAGES;
  console.log(
    `\nDone. ${total} messages sent in ${elapsed}s (~${(total / Number(elapsed)).toFixed(0)} msg/s)`,
  );
}

main().catch((err) => {
  console.error("Load test failed:", err.message);
  process.exit(1);
});
