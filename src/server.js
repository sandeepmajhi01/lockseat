import http from "http";

import app from "./app.js";

import connectDB from "./config/db.js";
import { connectRedis } from "./config/redis.js";
import { env } from "./config/env.js";

import { initializeSocket } from "./socket/socket.server.js";
import { startSocketSubscriber } from "./socket/socket.subscriber.js";

const PORT = env.PORT;

const startServer = async () => {
  try {
    // Connect Database
    await connectDB();

    // Connect Redis
    await connectRedis();

    // Create HTTP Server
    const server = http.createServer(app);

    // Initialize Socket.IO
    initializeSocket(server);

    await startSocketSubscriber();

    // Start Server
    server.listen(PORT, () => {
      console.log(`🚀 LockSeat Server running on PORT ${PORT}`);
    });
  } catch (error) {
    console.error("Server Startup Failed");
    console.error(error);

    process.exit(1);
  }
};

startServer();
