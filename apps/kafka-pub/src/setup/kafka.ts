import { Kafka } from "kafkajs";

const kafka = new Kafka({
  clientId: "kafka-pub",
  brokers: ["localhost:9092"],
});

export const producer = kafka.producer();

export const connectProducer = () => producer.connect();

export const sendMessage = async ({
  roomId,
  userId,
  text,
}: {
  roomId: string;
  userId: string;
  text: string;
}) => {
  await producer.send({
    topic: "chat-messages",
    messages: [
      {
        key: roomId, // key = partition key → same room always hits same partition
        value: JSON.stringify({ roomId, userId, text, ts: Date.now() }),
      },
    ],
  });
};
