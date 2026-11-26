import { createApp } from "./app.js";
import { readConfig } from "./config.js";

const config = readConfig();
const server = createApp(config).listen(config.PORT, () =>
  console.info(`FunRun API listening on port ${config.PORT}`),
);
for (const signal of ["SIGINT", "SIGTERM"])
  process.on(signal, () => {
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(1), 10_000).unref();
  });
