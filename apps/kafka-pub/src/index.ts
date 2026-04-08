import "dotenv/config"; // configure dotenv
import express, { Request, Response } from "express";
import cors from "cors";

const app = express();

const corsOptions = {
  origin: "http://localhost:8080",
  credentials: true, //access-control-allow-credentials:true
  optionSuccessStatus: 200,
};
app.use(cors(corsOptions));

app.get("/", (_req: Request, res: Response) => {
  return res.send("Express Typescript on Vercel");
});

const port = process.env.PORT || 8080;

app.listen(port, () => {
  return console.log(`Server is listening on ${port}`);
});
