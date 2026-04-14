import { loadAndSplitDocuments } from "./documentLoader";
import { buildVectorStore, isVectorStoreReady, retrieveRelevantChunks } from "./vectorStore";
import { generateResponse } from "./llmService";
import { logger } from "./utils/logger";

export class HRChatbot {
  private isInitialized: boolean = false;

  /**
   * Initializes the chatbot: loads documents, builds vector store.
   */
  async initialize(): Promise<void> {
    if (this.isInitialized) {
      logger.debug("Chatbot is already initialized.");
      return;
    }

    logger.info("Initializing HR Chatbot...");

    try {
      const documents = await loadAndSplitDocuments();

      if (documents.length === 0) {
        logger.warn("No documents were loaded. Chatbot will not be able to answer questions.");
        logger.warn("Add HR policy documents (.txt, .md) to the 'docs' directory.");
        this.isInitialized = true;
        return;
      }

      await buildVectorStore(documents);
      this.isInitialized = true;
      logger.info("✅ HR Chatbot initialized successfully!");
    } catch (error) {
      logger.error("Failed to initialize chatbot:", error);
      throw error;
    }
  }

  /**
   * Processes a user query and returns an AI-generated answer.
   */
  async askQuestion(query: string): Promise<string> {
    if (!this.isInitialized) {
      throw new Error("Chatbot is not initialized. Call initialize() first.");
    }

    if (!isVectorStoreReady()) {
      return "I don't have any HR policy documents loaded yet. Please add documents to the docs folder.";
    }

    try {
      logger.info(`Processing query: "${query}"`);

      const relevantChunks = await retrieveRelevantChunks(query);

      if (relevantChunks.length === 0) {
        return "I couldn't find any relevant information for your question.";
      }

      const answer = await generateResponse(query, relevantChunks);
      return answer;
    } catch (error) {
      logger.error("Error processing query:", error);
      return "Sorry, I encountered an error while processing your question. Please try again later.";
    }
  }

  /**
   * Checks if the chatbot is ready to answer questions.
   */
  isReady(): boolean {
    return this.isInitialized && isVectorStoreReady();
  }
}
