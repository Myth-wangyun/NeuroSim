import { NextRequest, NextResponse } from 'next/server';
import { generateBehaviorData, preprocessForModel } from '@/lib/data-processor';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { numTrials = 20, trialDuration = 60, sequenceLength = 10, frameSize = 64 } = body;

    const trials = generateBehaviorData(numTrials, trialDuration);
    const processed = preprocessForModel(trials, sequenceLength, frameSize);

    return NextResponse.json({
      success: true,
      metadata: processed.metadata,
      dataShape: {
        visualInput: [
          processed.visualInput.length,
          sequenceLength,
          frameSize,
          frameSize,
          3,
        ],
        neuralOutput: [processed.neuralOutput.length, processed.neuralOutput[0]?.length || 0],
      },
      sampleCount: processed.visualInput.length,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Failed to preprocess data' },
      { status: 500 }
    );
  }
}