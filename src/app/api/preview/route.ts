import { NextResponse } from 'next/server';
import { analyzeHeadersWithGemini } from '@/lib/gemini';
import { logger } from '@/lib/logger';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { headers, sampleRows, apiKey, model } = body;

    if (!headers || !Array.isArray(headers) || headers.length === 0) {
      return NextResponse.json(
        { success: false, error: 'CSV headers array is required.' },
        { status: 400 }
      );
    }

    if (!sampleRows || !Array.isArray(sampleRows)) {
      return NextResponse.json(
        { success: false, error: 'Sample rows array is required.' },
        { status: 400 }
      );
    }

    logger.info('API /preview called', { headersCount: headers.length, sampleCount: sampleRows.length });

    const mapping = await analyzeHeadersWithGemini(headers, sampleRows, apiKey, model);

    return NextResponse.json({
      success: true,
      mapping,
    });
  } catch (error: any) {
    logger.error('Error in POST /api/preview:', { error: error.message || error });
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Failed to analyze CSV headers using AI.',
      },
      { status: 500 }
    );
  }
}
