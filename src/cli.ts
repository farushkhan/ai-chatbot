import * as readline from "readline/promises";
import { HRChatbot } from "./chatbot";
import { validateConfig } from "./config";
import { logger } from "./utils/logger";

/**
 * Runs the interactive CLI chat interface.
 */
export async function runCLI(): Promise<void> {
  try {
    validateConfig();
  } catch (error) {
    if (error instanceof Error) {
      console.error(error.message);
    }
    process.exit(1);
  }

  const chatbot = new HRChatbot();

  console.log("\n");
  console.log("╔═══════════════════════════════════════════════════╗");
  console.log("║                    HR AI Chatbot                  ║");
  console.log("╚═══════════════════════════════════════════════════╝");
  console.log("\n");

  try {
    await chatbot.initialize();
  } catch (error) {
    logger.error("Failed to start chatbot. Exiting.");
    process.exit(1);
  }

  console.log("\n");
  console.log("Welcome to HR Chatbot! Ask me anything about company policies.");
  console.log("Type 'exit' or 'quit' to end the session.");
  console.log("\n");

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  while (true) {
    const query = await rl.question("You: ");

    if (query.toLowerCase() === "exit" || query.toLowerCase() === "quit") {
      console.log("\nChatbot: Goodbye! Have a great day.\n");
      break;
    }

    if (query.trim() === "") {
      continue;
    }

    console.log("\nChatbot is thinking...\n");

    try {
      const response = await chatbot.askQuestion(query);
      console.log(`Chatbot: ${response}`);
      console.log("\n");
    } catch (error) {
      console.log("Chatbot: Sorry, I'm having trouble answering right now.");
      console.log("\n");
    }
  }

  rl.close();
}
