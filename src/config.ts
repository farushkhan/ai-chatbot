import * as dotenv from "dotenv";
import * as path from "path";

dotenv.config();

export const config = {
  pineconeApiKey: process.env.PINE_CONE_API_KEY,
  googleApiKey: process.env.GOOGLE_API_KEY || "",
  docsPath: path.resolve(process.env.DOCS_PATH || "./docs"),
  vectorStorePath: path.resolve(process.env.VECTOR_STORE_PATH || "./vector_store"),
  embeddingModel: "embedding-001",
  llmModel: "gemini-pro",
  chunkSize: 1000,
  chunkOverlap: 200,
  topK: 5, // number of relevant chunks to retrieve
};

export function validateConfig(): void {
  if (!config.googleApiKey || config.googleApiKey === "your_google_api_key_here") {
    throw new Error(
      "Invalid key"
    );
  }
}
