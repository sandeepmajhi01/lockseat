// import { io } from "socket.io-client";

// const socket = io("http://localhost:5000");

// socket.on("connect", () => {
//   console.log("Connected");

//   console.log(socket.id);
// });

// -----------------------updated file ----------------------------

import { io } from "socket.io-client";

const socket = io("http://localhost:5000");

socket.on("connect", () => {
  console.log("Connected");
  console.log("Socket ID:", socket.id);
});

socket.on("seat-booked", (data) => {
  console.log("\n==========================");
  console.log("LIVE SEAT UPDATE RECEIVED");
  console.log("==========================");
  console.log(data);
});

socket.on("disconnect", () => {
  console.log("Disconnected");
});
