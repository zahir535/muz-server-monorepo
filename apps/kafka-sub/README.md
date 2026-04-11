# kafka-sub

### Testing on Postman

```javascript
// on Postman, connect to websocket to publish:
ws://localhost:8080?room=<room-id>

// then send message with object structure of
{
  "userId": "user-002",
  "text": "the message"
}

```

### Setup of the server

```javascript
// on Postman, connect to websocket to consume:
ws://localhost:5430?room=<room-id>

// receive the message and structure it in the UI of the client if needed

```

```javascript
// packages used
yarn workspace kafka-sub add cors dotenv express ws kafkajs

yarn workspace kafka-sub add -D @types/body-parser @types/cors @types/express @types/node nodemon pre-commit rimraf ts-node typescript


// running the server
yarn workspace kafka-sub start

```
