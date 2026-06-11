import { NextResponse } from 'next/server';
import { generateBehaviorData, FIGSHARE_DATASET, preprocessForModel } from '@/lib/data-processor';

export async function GET() {
  try {
    // Generate synthetic dataset for demonstration
    // Use smaller params for API: 5 trials, 10s each
    const trials = generateBehaviorData(5, 10);

    const trialSummaries = trials.map((t) => ({
      trialId: t.trialId,
      duration: t.endTime - t.startTime,
      numNeurons: t.neuralData.length,
      totalSpikes: t.neuralData.reduce((sum, n) => sum + n.spikeTimes.length, 0),
      rewardGiven: t.rewardGiven,
      avgPosition: t.behaviorData.reduce((sum, b) => sum + b.position.x, 0) / t.behaviorData.length,
      avgVelocity:
        t.behaviorData.reduce((sum, b) => sum + b.velocity, 0) / t.behaviorData.length,
    }));

    return NextResponse.json({
      success: true,
      dataset: {
        ...FIGSHARE_DATASET,
      },
      summary: {
        numTrials: trials.length,
        totalNeurons: trials[0]?.neuralData.length || 0,
        totalSpikes: trialSummaries.reduce((sum, t) => sum + t.totalSpikes, 0),
        samplingRate: FIGSHARE_DATASET.samplingRate,
      },
      trials: trialSummaries,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Failed to generate dataset' },
      { status: 500 }
    );
  }
}