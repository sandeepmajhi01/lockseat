import axios from "axios";
import crypto from "crypto";

const BASE_URL = "http://localhost:5000";

// Replace this with a fresh seat ID every time
const seatId = "6a721d736782d3bfb732789b";

const TOTAL_REQUESTS = 100;

const test = async () => {
  console.time("Stress Test");

  const requests = [];

  for (let i = 1; i <= TOTAL_REQUESTS; i++) {
    requests.push(
      axios
        .post(
          `${BASE_URL}/booking`,
          {
            seatId,
            userId: `user-${i}`,
          },
          {
            headers: {
              "Idempotency-Key": crypto.randomUUID(),
            },
          },
        )
        .then(() => ({
          success: true,
          user: i,
        }))
        .catch((err) => ({
          success: false,
          user: i,
          status: err.response?.status,
          message: err.response?.data?.message,
        })),
    );
  }

  const results = await Promise.all(requests);

  const success = results.filter((r) => r.success);

  const failed = results.filter((r) => !r.success);

  console.log("\n========== RESULT ==========\n");

  console.log("Total Requests :", TOTAL_REQUESTS);
  console.log("Successful     :", success.length);
  console.log("Failed         :", failed.length);
  console.table(failed.slice(0, 10));

  console.log("\nSuccessful Users:");

  console.table(success);

  console.timeEnd("Stress Test");
};

test();
