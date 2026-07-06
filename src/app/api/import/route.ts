import { NextResponse } from 'next/server';
import { extractBatchWithGemini } from '@/lib/gemini';
import { processAndRepairRecords } from '@/lib/repair';
import { withRetry } from '@/lib/batch';
import { logger } from '@/lib/logger';

export async function POST(req: Request) {
  const startTime = Date.now();
  try {
    const body = await req.json();
    const { batchRows, headerMapping, startRowIndex = 0, apiKey, model } = body;

    if (!batchRows || !Array.isArray(batchRows) || batchRows.length === 0) {
      return NextResponse.json(
        { success: false, error: 'batchRows array is required and cannot be empty.' },
        { status: 400 }
      );
    }

    if (!headerMapping || typeof headerMapping !== 'object') {
      return NextResponse.json(
        { success: false, error: 'headerMapping object is required.' },
        { status: 400 }
      );
    }

    logger.info(`API /import called for batch of ${batchRows.length} rows starting at index ${startRowIndex}`);

    // Step 1: Call Gemini with exponential backoff retry
    const rawAiExtracted = await withRetry(
      () => extractBatchWithGemini(batchRows, headerMapping, apiKey, model),
      {
        maxRetries: 3,
        initialDelayMs: 1500,
        backoffFactor: 2,
        onRetry: (attempt, err) => {
          logger.warn(`API /import retry attempt ${attempt} for batch at index ${startRowIndex}: ${err.message}`);
        },
      }
    );

    // Step 2: Validate, repair, normalize, and check skip rules
    const { imported, skipped } = processAndRepairRecords(rawAiExtracted, startRowIndex);

    const processingTimeMs = Date.now() - startTime;

    logger.info(`Batch extraction complete. Imported: ${imported.length}, Skipped: ${skipped.length}, Time: ${processingTimeMs}ms`);

    return NextResponse.json({
      success: true,
      imported,
      skipped,
      totalProcessed: batchRows.length,
      processingTimeMs,
    });
  } catch (error: any) {
    logger.error('Error in POST /api/import:', { error: error.message || error });
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Failed to process batch using AI.',
      },
      { status: 500 }
    );
  }
}
