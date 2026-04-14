import { Document } from "@langchain/core/documents";
import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";
import { config } from "./config";
import { logger } from "./utils/logger";

interface VectorEntry {
  document: Document;
  embedding: number[];
}

let vectorEntries: VectorEntry[] = [];
let embeddingsModel: GoogleGenerativeAIEmbeddings | null = null;

/**
 * Creates or returns the embeddings model.
 * Uses Google's official embedding API via LangChain integration.
 */
function getEmbeddingsModel(): GoogleGenerativeAIEmbeddings {
  if (!embeddingsModel) {
    embeddingsModel = new GoogleGenerativeAIEmbeddings({
      apiKey: config.googleApiKey,
      modelName: "text-embedding-004",
    });
  }
  return embeddingsModel;
}

/**
 * Computes cosine similarity between two vectors.
 * Standard method to measure semantic similarity between embeddings.
 */
function cosineSimilarity(a: number[], b: number[]): number {
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i++) {
    dotProduct += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  if (normA === 0 || normB === 0) return 0;
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

/**
 * Builds the vector store from document chunks.
 * Calls Google API to generate embeddings for each document chunk.
 */
export async function buildVectorStore(documents: Document[]): Promise<void> {
  logger.info("Building vector store from documents...");

  if (documents.length === 0) {
    throw new Error("No documents provided to build vector store.");
  }

  const embeddings = getEmbeddingsModel();
  vectorEntries = [];

  // Process documents and call embeddings API
  for (const doc of documents) {
    try {
      // This makes actual API call to Google Generative AI to get embedding vector
      const embedding = await embeddings.embedQuery(doc.pageContent);

      vectorEntries.push({
        document: doc,
        embedding: embedding,
      });

      logger.debug(`Generated embedding for document: ${doc.metadata.fileName}`);
    } catch (err) {
      logger.error(`Failed to generate embedding for document: ${doc.metadata.fileName}`, err);
    }
  }

  logger.info(`✅ Vector store built successfully with ${vectorEntries.length} embeddings from Google API.`);
}

/**
 * Checks if the vector store is initialized.
 */
export function isVectorStoreReady(): boolean {
  return vectorEntries.length > 0;
}

/**
 * Retrieves the top-K most relevant document chunks for a given query.
 * 1. Calls API to generate embedding for user query
 * 2. Calculates similarity against all stored embeddings
 * 3. Returns most relevant documents
 */
export async function retrieveRelevantChunks(query: string): Promise<Document[]> {
  if (!isVectorStoreReady()) {
    throw new Error("Vector store is not initialized. Please run the ingestion step first.");
  }

  logger.debug(`Retrieving top ${config.topK} chunks for query: "${query}"`);

  const embeddings = getEmbeddingsModel();

  // Call Google API to generate embedding for user query
  const queryEmbedding = await embeddings.embedQuery(query);

  // Compute similarity scores between query embedding and all document embeddings
  const scored = vectorEntries.map((entry) => ({
    document: entry.document,
    score: cosineSimilarity(queryEmbedding, entry.embedding),
  }));

  // Sort by similarity score descending and take top K results
  scored.sort((a, b) => b.score - a.score);
  const topResults = scored.slice(0, config.topK).map((s) => s.document);

  logger.debug(`Retrieved ${topResults.length} relevant chunks with semantic similarity matching.`);
  return topResults;
}
