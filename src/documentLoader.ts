import * as fs from "fs";
import * as path from "path";
import { Document } from "@langchain/core/documents";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { config } from "./config";
import { logger } from "./utils/logger";

/**
 * Loads all .txt and .md documents from the docs directory.
 */
async function loadTextDocuments(docsPath: string): Promise<Document[]> {
  const documents: Document[] = [];

  if (!fs.existsSync(docsPath)) {
    logger.warn(`Docs directory not found: ${docsPath}. Creating it...`);
    fs.mkdirSync(docsPath, { recursive: true });
    return documents;
  }

  const files = fs.readdirSync(docsPath);
  const supportedExtensions = [".txt", ".md"];

  for (const file of files) {
    const filePath = path.join(docsPath, file);
    const ext = path.extname(file).toLowerCase();

    if (!supportedExtensions.includes(ext)) {
      logger.debug(`Skipping unsupported file: ${file}`);
      continue;
    }

    try {
      const content = fs.readFileSync(filePath, "utf-8");
      documents.push(
        new Document({
          pageContent: content,
          metadata: {
            source: filePath,
            fileName: file,
            fileType: ext,
          },
        })
      );
      logger.info(`Loaded document: ${file}`);
    } catch (err) {
      logger.error(`Failed to load file: ${file}`, err);
    }
  }

  return documents;
}

/**
 * Splits documents into smaller chunks for embedding.
 */
async function splitDocuments(documents: Document[]): Promise<Document[]> {
  const splitter = new RecursiveCharacterTextSplitter({
    chunkSize: config.chunkSize,
    chunkOverlap: config.chunkOverlap,
    separators: ["\n\n", "\n", ". ", " ", ""],
  });

  const chunks = await splitter.splitDocuments(documents);
  logger.info(`Split ${documents.length} document(s) into ${chunks.length} chunks`);
  return chunks;
}

/**
 * Main function: loads and splits all HR policy documents.
 */
export async function loadAndSplitDocuments(): Promise<Document[]> {
  logger.info(`Loading documents from: ${config.docsPath}`);
  const rawDocuments = await loadTextDocuments(config.docsPath);

  if (rawDocuments.length === 0) {
    logger.warn("No documents found in the docs directory.");
    return [];
  }

  const chunks = await splitDocuments(rawDocuments);
  return chunks;
}
