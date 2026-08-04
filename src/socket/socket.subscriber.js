import { subscriber } from "../config/redis.js";
import { getIO } from "./socket.server.js";

export const startSocketSubscriber = async () => {
  await subscriber.subscribe("seat-events", (message) => {
    const event = JSON.parse(message);

    console.log("Seat Event Received:", event);

    const io = getIO();

    io.emit(event.event, event.data);
  });

  console.log("Socket Subscriber Started");
};
