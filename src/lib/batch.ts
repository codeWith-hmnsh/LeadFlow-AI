import { logger } from './logger';

/**
 * Splits an array of records into chunks of the specified size.
 */
export function chunkArray<T>(items: T[], chunkSize: number = 25): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < items.length; i += chunkSize) {
    chunks.push(items.slice(i, i + chunkSize));
  }
  return chunks;
}

/**
 * Executes an async function with automatic retry and exponential backoff.
 * Useful for handling temporary rate limits or network issues during LLM batch processing.
 */
export async function withRetry<T>(
  fn: () => Promise<T>,
  options: {
    maxRetries?: number;
    initialDelayMs?: number;
    backoffFactor?: number;
    onRetry?: (attempt: number, error: any) => void;
  } = {}
): Promise<T> {
  const maxRetries = options.maxRetries ?? 3;
  let delay = options.initialDelayMs ?? 1000;
  const backoffFactor = options.backoffFactor ?? 2;

  let lastError: any;

  for (let attempt = 1; attempt <= maxRetries + 1; attempt++) {
    try {
      return await fn();
    } catch (error: any) {
      lastError = error;

      if (attempt <= maxRetries) {
        logger.warn(`Batch processing failed on attempt ${attempt}. Retrying in ${delay}ms...`, {
          error: error.message || error,
        });

        if (options.onRetry) {
          options.onRetry(attempt, error);
        }

        await new Promise((resolve) => setTimeout(resolve, delay));
        delay *= backoffFactor;
      }
    }
  }

  logger.error(`Batch processing failed after ${maxRetries} retries.`, {
    error: lastError?.message || lastError,
  });

  throw lastError;
}
