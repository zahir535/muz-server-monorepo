"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendMessage = exports.connectProducer = exports.producer = void 0;
const kafkajs_1 = require("kafkajs");
const kafka = new kafkajs_1.Kafka({
    clientId: "kafka-pub",
    brokers: ["localhost:9092"],
});
exports.producer = kafka.producer();
const connectProducer = () => exports.producer.connect();
exports.connectProducer = connectProducer;
const sendMessage = async ({ roomId, userId, text, }) => {
    await exports.producer.send({
        topic: "chat-messages",
        messages: [
            {
                key: roomId, // key = partition key → same room always hits same partition
                value: JSON.stringify({ roomId, userId, text, ts: Date.now() }),
            },
        ],
    });
};
exports.sendMessage = sendMessage;
