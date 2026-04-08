import { Kafka } from "kafkajs";

const kafka = new Kafka({
  clientId: "kafka-sub",
  brokers: ["localhost:9092"],
});

export const consumer = kafka.consumer({ groupId: "chat-sub" });

export const connectConsumer = () => consumer.connect();

export const startConsuming = async (
  onMessage: (msg: {
    roomId: string;
    userId: string;
    text: string;
    ts: number;
  }) => void,
) => {
  await consumer.subscribe({ topic: "chat-messages", fromBeginning: false });
  await consumer.run({
    eachMessage: async ({ message }) => {
      const payload = JSON.parse(message.value!.toString());
      onMessage(payload);
    },
  });
};
