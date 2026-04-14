import { GoogleGenerativeAI, HarmBlockThreshold, HarmCategory } from "@google/generative-ai";
import { Document } from "@langchain/core/documents";
import { config } from "./config";
import { logger } from "./utils/logger";

let genAI: GoogleGenerativeAI | null = null;

/**
 * Initializes or returns the Google Generative AI client.
 */
function getGenAI(): GoogleGenerativeAI {
  if (!genAI) {
    if (!config.googleApiKey) {
      throw new Error("Google API Key is not configured.");
    }
    genAI = new GoogleGenerativeAI(config.googleApiKey);
  }
  return genAI;
}

/**
 * Formats the retrieved document chunks into context for the LLM prompt.
 */
function formatContext(documents: Document[]): string {
  return documents
    .map((doc, i) => `[Document ${i + 1}]
Source: ${doc.metadata.fileName || "Unknown"}
Content:
${doc.pageContent}`)
    .join("\n\n");
}

/**
 * Generates a response using Google Gemini with RAG context.
 */
export async function generateResponse(query: string, relevantDocuments: Document[]): Promise<string> {
  const genAI = getGenAI();

  logger.debug("Generating LLM response for query...");

  const context = formatContext(relevantDocuments);

  const systemPrompt = `
You are an HR Assistant for a company. Your job is to answer employee questions about HR policies.

You MUST ONLY use information provided in the CONTEXT below to answer the user's question.
If the answer is not present in the CONTEXT, you MUST say "I don't have information about that in my HR policies database. Please check with HR directly."
Do NOT make up information. Do NOT use your general knowledge.

Respond in a helpful, professional, and friendly tone. Keep answers concise and relevant.

CONTEXT:
${context}

USER QUESTION: ${query}

ANSWER:
`;

  const model = genAI.getGenerativeModel({
    model: config.llmModel,
    generationConfig: {
      temperature: 0.2, // Low temperature for factual responses
      maxOutputTokens: 1024,
    },
    safetySettings: [
      {
        category: HarmCategory.HARM_CATEGORY_HARASSMENT,
        threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
      },
      {
        category: HarmCategory.HARM_CATEGORY_HATE_SPEECH,
        threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
      },
      {
        category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT,
        threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
      },
      {
        category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT,
        threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
      },
    ],
  });

  try {
    const result = await model.generateContent(systemPrompt);
    const response = result.response;
    const text = response.text();

    logger.debug("LLM response generated successfully.");
    return text.trim();
  } catch (error) {
    logger.error("Error generating LLM response:", error);
    throw new Error("Failed to generate response. Please try again later.");
  }
}
