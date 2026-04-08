"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.startConsuming = exports.connectConsumer = exports.consumer = void 0;
const kafkajs_1 = require("kafkajs");
const kafka = new kafkajs_1.Kafka({
    clientId: "kafka-sub",
    brokers: ["localhost:9092"],
});
exports.consumer = kafka.consumer({ groupId: "chat-sub" });
const connectConsumer = () => exports.consumer.connect();
exports.connectConsumer = connectConsumer;
const startConsuming = async (onMessage) => {
    await exports.consumer.subscribe({ topic: "chat-messages", fromBeginning: false });
    await exports.consumer.run({
        eachMessage: async ({ message }) => {
            const payload = JSON.parse(message.value.toString());
            onMessage(payload);
        },
    });
};
exports.startConsuming = startConsuming;
