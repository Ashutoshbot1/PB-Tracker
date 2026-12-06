import { env } from "./config/env.js";
import app from "./app.js";

const PORT = env.PORT;

app.listen(PORT, () => {
  console.log(`App is listening on PORT: ${PORT}`);
});
