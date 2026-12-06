import "dotenv/config";
import { createServer } from "node:http";
import mongoose from "mongoose";
import app from "./app.js";
import { createRealtimeServer } from "./realtime.js";

const port = Number(process.env.PORT ?? 3000);
const mongoUri = process.env.MONGO_URI;

if (!mongoUri) {
  throw new Error("MONGO_URI must be configured before starting the API.");
}

try {
  await mongoose.connect(mongoUri);
  const server = createServer(app);
  createRealtimeServer(server);
  server.listen(port, () => {
    console.log(`PulseWorks API listening on port ${port}`);
  });
} catch (error) {
  console.error("Unable to start the PulseWorks API:", error);
  process.exitCode = 1;
}
