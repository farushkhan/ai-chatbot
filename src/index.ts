import { runCLI } from "./cli";

// Start the chatbot CLI interface when this file is executed
runCLI().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
