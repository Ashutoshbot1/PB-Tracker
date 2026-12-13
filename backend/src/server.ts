import { env } from "./config/env.js";
import app from "./app.js";
import { redisClient } from "./config/redis.js";

const PORT = env.PORT;

await redisClient.connect();

app.listen(PORT, () => {
  console.log(`App is listening on PORT: ${PORT}`);
});
