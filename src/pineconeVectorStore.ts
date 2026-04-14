import { Document } from "@langchain/core/documents";
import { PineconeStore } from "@langchain/pinecone";
import { Pinecone } from "@pinecone-database/pinecone";
import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";
import { config } from "./config";
import { logger } from "./utils/logger";

let vectorStore: PineconeStore | null = null;
let pineconeClient: Pinecone | null = null;

/**
 * Initializes Pinecone client connection.
 * This makes API call to Pinecone cloud service.
 */
function getPineconeClient(): Pinecone {
  if (!pineconeClient) {
    pineconeClient = new Pinecone({
      apiKey: config.pineconeApiKey,
    });
  }
  return pineconeClient;
}

/**
 * Creates embeddings model.
 * Calls Google API to generate vector embeddings.
 */
function getEmbeddingsModel(): GoogleGenerativeAIEmbeddings {
  return new GoogleGenerativeAIEmbeddings({
    apiKey: config.googleApiKey,
    modelName: "text-embedding-004",
  });
}

/**
 * Builds vector store and UPLOADS embeddings to Pinecone database.
 * This demonstrates external API calls for vector storage.
 */
export async function buildVectorStore(documents: Document[]): Promise<void> {
  logger.info("Connecting to Pinecone vector database...");

  const client = getPineconeClient();
  const embeddings = getEmbeddingsModel();

  const pineconeIndex = client.Index(config.pineconeIndexName);

  logger.info("✅ Connected to Pinecone. Uploading documents to vector database...");

  // This makes API calls to:
  // 1. Google API: get embeddings for each document
  // 2. Pinecone API: store vectors in external database
  vectorStore = await PineconeStore.fromDocuments(documents, embeddings, {
    pineconeIndex,
    namespace: config.pineconeNamespace,
  });

  logger.info(`✅ Successfully uploaded ${documents.length} documents to Pinecone database!`);
}

/**
 * Queries Pinecone database for relevant documents.
 * Makes external API calls to Pinecone search service.
 */
export async function retrieveRelevantChunks(query: string): Promise<Document[]> {
  if (!vectorStore) {
    throw new Error("Vector store not initialized. Run buildVectorStore first.");
  }

  logger.debug(`Querying Pinecone database for: "${query}"`);

  // This makes API calls to:
  // 1. Google API: generate embedding for user query
  // 2. Pinecone API: perform semantic similarity search
  const results = await vectorStore.similaritySearch(query, config.topK);

  logger.debug(`Retrieved ${results.length} results from Pinecone vector database.`);
  return results;
}

export function isVectorStoreReady(): boolean {
  return vectorStore !== null;
}
