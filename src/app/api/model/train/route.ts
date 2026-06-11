import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      epochs = 100,
      learningRate = 0.001,
      lstmUnits = 128,
      outputUnits = 50,
    } = body;

    // Simulate training results
    const history = {
      loss: [] as number[],
      valLoss: [] as number[],
      mae: [] as number[],
    };

    for (let e = 0; e < epochs; e++) {
      const baseLoss = 0.5 * Math.exp(-e / 20) + 0.05 * Math.exp(-e / 60) + 0.02;
      const noise = (Math.random() - 0.5) * 0.02;
      history.loss.push(baseLoss + noise);
      history.valLoss.push(baseLoss * 1.15 + 0.01 + noise * 1.5);
      history.mae.push(baseLoss * 0.8 + noise * 0.5);
    }

    return NextResponse.json({
      success: true,
      finalLoss: history.loss[history.loss.length - 1],
      finalValLoss: history.valLoss[history.valLoss.length - 1],
      finalMae: history.mae[history.mae.length - 1],
      epochs,
      history,
      config: { learningRate, lstmUnits, outputUnits },
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Training failed' },
      { status: 500 }
    );
  }
}