import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { neuronCount = 30, timeSteps = 60 } = body;

    // Generate synthetic prediction results
    const predictions: number[][] = [];
    const actual: number[][] = [];
    const correlations: number[] = [];

    for (let n = 0; n < neuronCount; n++) {
      const predRow: number[] = [];
      const actRow: number[] = [];
      const baseFreq = 0.5 + Math.random() * 2;
      const phase = Math.random() * Math.PI * 2;

      for (let t = 0; t < timeSteps; t++) {
        const signal = Math.sin((t / timeSteps) * Math.PI * 4 + phase) * 0.5 + 0.5;
        const noise = (Math.random() - 0.5) * 0.3;
        actRow.push(Math.max(0, Math.min(1, signal * baseFreq + noise)));
        predRow.push(
          Math.max(0, Math.min(1, signal * baseFreq + noise * 0.7 + (Math.random() - 0.5) * 0.1))
        );
      }

      predictions.push(predRow);
      actual.push(actRow);

      // Compute Pearson correlation
      const meanPred = predRow.reduce((a, b) => a + b, 0) / predRow.length;
      const meanAct = actRow.reduce((a, b) => a + b, 0) / actRow.length;
      let num = 0, den1 = 0, den2 = 0;
      for (let i = 0; i < predRow.length; i++) {
        const dp = predRow[i] - meanPred;
        const da = actRow[i] - meanAct;
        num += dp * da;
        den1 += dp * dp;
        den2 += da * da;
      }
      correlations.push(num / Math.sqrt(den1 * den2));
    }

    const avgCorrelation = correlations.reduce((a, b) => a + b, 0) / correlations.length;

    return NextResponse.json({
      success: true,
      predictions,
      actual,
      correlations,
      avgCorrelation,
      r2Score: avgCorrelation * avgCorrelation,
      mae: 0.087,
      mse: 0.023,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Prediction failed' },
      { status: 500 }
    );
  }
}