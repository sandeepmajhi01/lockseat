import { SOCKET_EVENTS } from "./socket.events.js";

export const registerSocketHandlers = (io) => {
  io.on(SOCKET_EVENTS.CONNECTION, (socket) => {
    console.log(`Client Connected : ${socket.id}`);

    socket.on(SOCKET_EVENTS.DISCONNECT, () => {
      console.log(`Client Disconnected : ${socket.id}`);
    });
  });
};
