
import app from "./app";
import { env } from "./config/env";

const server = app.listen(env.PORT, () => {
  console.log(`EventHive API is running on port ${env.PORT}`);
});

server.on("error", (error) => {
  console.error("Server startup error:", error);
  process.exit(1);
});
