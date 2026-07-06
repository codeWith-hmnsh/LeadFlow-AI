import { GoogleGenAI } from '@google/genai';
import { logger } from './logger';
import { MAPPING_SYSTEM_PROMPT, buildMappingPrompt } from '@/prompts/mappingPrompt';
import { EXTRACTION_SYSTEM_PROMPT, buildExtractionPrompt } from '@/prompts/extractionPrompt';
import { HeaderMapping } from '@/types/crm';

/**
 * Helper to get a valid GoogleGenAI client instance.
 */
function getGenAIClient(customApiKey?: string): GoogleGenAI {
  const apiKey = customApiKey || process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is missing. Please set it in your environment variables or pass it in the request.');
  }
  return new GoogleGenAI({ apiKey });
}

/**
 * Cleans markdown code fences from JSON strings if present.
 */
function cleanJsonOutput(text: string): string {
  let cleaned = text.trim();
  if (cleaned.startsWith('```json')) {
    cleaned = cleaned.slice(7);
  } else if (cleaned.startsWith('```')) {
    cleaned = cleaned.slice(3);
  }
  if (cleaned.endsWith('```')) {
    cleaned = cleaned.slice(0, -3);
  }
  return cleaned.trim();
}

/**
 * Phase 1: Header Understanding using Gemini
 */
export async function analyzeHeadersWithGemini(
  headers: string[],
  sampleRows: Record<string, any>[],
  customApiKey?: string,
  modelName: string = process.env.GEMINI_MODEL || 'gemini-2.5-flash'
): Promise<HeaderMapping> {
  const ai = getGenAIClient(customApiKey);
  const prompt = buildMappingPrompt(headers, sampleRows);

  logger.info(`Starting Phase 1 Header Understanding with model: ${modelName}`, {
    headersCount: headers.length,
  });

  const startTime = Date.now();
  const response = await ai.models.generateContent({
    model: modelName,
    contents: prompt,
    config: {
      systemInstruction: MAPPING_SYSTEM_PROMPT,
      responseMimeType: 'application/json',
      temperature: 0.1, // Low temperature for consistent schema mapping
    },
  });

  const latencyMs = Date.now() - startTime;
  const rawText = response.text || '{}';
  const cleanedJson = cleanJsonOutput(rawText);

  try {
    const mapping: HeaderMapping = JSON.parse(cleanedJson);
    logger.info(`Phase 1 Header Understanding completed in ${latencyMs}ms`);
    return mapping;
  } catch (error: any) {
    logger.error('Failed to parse Phase 1 Gemini JSON response', { rawText, error: error.message });
    throw new Error(`AI returned invalid JSON during header mapping: ${error.message}`);
  }
}

/**
 * Phase 2: Batch Extraction using Gemini
 */
export async function extractBatchWithGemini(
  batchRows: Record<string, any>[],
  headerMapping: HeaderMapping,
  customApiKey?: string,
  modelName: string = process.env.GEMINI_MODEL || 'gemini-2.5-flash'
): Promise<any[]> {
  const ai = getGenAIClient(customApiKey);
  const prompt = buildExtractionPrompt(batchRows, headerMapping);

  logger.info(`Starting Phase 2 Batch Extraction for ${batchRows.length} rows with model: ${modelName}`);

  const startTime = Date.now();
  const response = await ai.models.generateContent({
    model: modelName,
    contents: prompt,
    config: {
      systemInstruction: EXTRACTION_SYSTEM_PROMPT,
      responseMimeType: 'application/json',
      temperature: 0.2,
    },
  });

  const latencyMs = Date.now() - startTime;
  const rawText = response.text || '[]';
  const cleanedJson = cleanJsonOutput(rawText);

  try {
    const extractedArray: any[] = JSON.parse(cleanedJson);
    if (!Array.isArray(extractedArray)) {
      throw new Error('Expected JSON array from Gemini extraction, got object or other type.');
    }
    logger.info(`Phase 2 Batch Extraction completed in ${latencyMs}ms for ${extractedArray.length} records`);
    return extractedArray;
  } catch (error: any) {
    logger.error('Failed to parse Phase 2 Gemini JSON response', { rawText, error: error.message });
    throw new Error(`AI returned invalid JSON during batch extraction: ${error.message}`);
  }
}
