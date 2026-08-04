// import { createClient } from "redis";
// import { env } from "./env.js";

// export const redis = createClient({
//   url: env.REDIS_URL,
// });

// export const connectRedis = async () => {
//   try {
//     await redis.connect();

//     console.log("Redis Connected");
//   } catch (error) {
//     console.error("Redis Connection Failed");
//     console.error(error);

//     process.exit(1);
//   }
// };

//Another one ---------------------------------------------------------------------------------------

// import { createClient } from "redis";
// import { env } from "./env.js";

// export const redis = createClient({
//   url: env.REDIS_URL,
// });

// // Dedicated client for distributed locking
// export const lockRedis = redis.duplicate();

// export const connectRedis = async () => {
//   try {
//     await redis.connect();

//     await lockRedis.connect();

//     console.log("Redis Connected");
//   } catch (error) {
//     console.error("Redis Connection Failed");
//     console.error(error);

//     process.exit(1);
//   }
// };

//Another one ------------------------------------------------------------------

import { createClient } from "redis";
import { env } from "./env.js";

export const redis = createClient({
  url: env.REDIS_URL,
});

// Lock Client
export const lockRedis = redis.duplicate();

// Publisher
export const publisher = redis.duplicate();

// Subscriber
export const subscriber = redis.duplicate();

export const connectRedis = async () => {
  try {
    await redis.connect();

    await lockRedis.connect();

    await publisher.connect();

    await subscriber.connect();

    console.log("Redis Connected");
  } catch (error) {
    console.error("Redis Connection Failed");
    console.error(error);

    process.exit(1);
  }
};
