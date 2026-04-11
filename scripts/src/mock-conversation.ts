/**
 * mock-conversation.ts
 *
 * Simulates scripted multi-user conversations through kafka-pub.
 * Each unique userId in a room gets its own WebSocket connection.
 *
 * Usage:
 *   yarn workspace scripts mock
 *
 * Prerequisites: kafka-pub running on ws://localhost:8080
 */

import WebSocket from "ws";

const PUB_URL = "ws://localhost:8080";

interface Message {
  userId: string;
  text: string;
  delayMs?: number; // delay before this message is sent
}

interface Conversation {
  room: string;
  messages: Message[];
}

const CONVERSATIONS: Conversation[] = [
  {
    room: "room-001",
    messages: [
      { userId: "alice", text: "Hey Bob, you around?" },
      { userId: "bob", text: "Yeah, what's up?", delayMs: 1200 },
      { userId: "alice", text: "Can you review my PR?", delayMs: 800 },
      { userId: "bob", text: "Sure, send me the link", delayMs: 600 },
      { userId: "alice", text: "github.com/org/repo/pull/42", delayMs: 400 },
      { userId: "bob", text: "On it!", delayMs: 1000 },
    ],
  },
  {
    room: "room-002",
    messages: [
      { userId: "carol", text: "Anyone seen the deploy logs?" },
      { userId: "dave", text: "Check #deployments channel", delayMs: 2000 },
      { userId: "carol", text: "Found it, thanks!", delayMs: 700 },
    ],
  },
  {
    room: "room-003",
    messages: [
      { userId: "eve", text: "Standup in 5" },
      { userId: "frank", text: "Be right there", delayMs: 500 },
      { userId: "grace", text: "Same, just finishing something up", delayMs: 800 },
      { userId: "eve", text: "No rush", delayMs: 300 },
    ],
  },
];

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

async function runConversation(conversation: Conversation): Promise<void> {
  const { room, messages } = conversation;
  const userIds = [...new Set(messages.map((m) => m.userId))];
  const sockets = new Map<string, WebSocket>();

  // Open one connection per unique user
  for (const userId of userIds) {
    const ws = await openSocket(`${PUB_URL}?room=${room}`);
    sockets.set(userId, ws);
    console.log(`[${room}] ${userId} connected`);
  }

  // Send messages in sequence with optional delays
  for (const { userId, text, delayMs } of messages) {
    if (delayMs) await sleep(delayMs);
    const ws = sockets.get(userId)!;
    ws.send(JSON.stringify({ userId, text }));
    console.log(`[${room}] ${userId}: ${text}`);
  }

  // Let the last messages propagate before closing
  await sleep(500);

  for (const [userId, ws] of sockets) {
    ws.close();
    console.log(`[${room}] ${userId} disconnected`);
  }
}

async function main(): Promise<void> {
  console.log("Starting mock conversations...\n");

  // Run all room conversations concurrently
  await Promise.all(CONVERSATIONS.map(runConversation));

  console.log("\nAll mock conversations complete.");
}

main().catch((err) => {
  console.error("Error running mock conversations:", err.message);
  process.exit(1);
});
