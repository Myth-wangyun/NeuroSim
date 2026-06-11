/**
 * 数据预处理与获取模块
 * 从 Figshare 仓库获取神经科学数据集，进行预处理
 */

export interface BehaviorData {
  timestamp: number;
  position: { x: number; y: number };
  velocity: number;
  headDirection: number;
  lickCount: number;
}

export interface NeuralSpike {
  neuronId: number;
  spikeTimes: number[];
  waveform?: number[];
  clusterQuality: 'good' | 'mua' | 'noise';
}

export interface TrialData {
  trialId: number;
  startTime: number;
  endTime: number;
  vrPosition: { x: number; y: number };
  rewardGiven: boolean;
  behaviorData: BehaviorData[];
  neuralData: NeuralSpike[];
}

export interface DatasetMetadata {
  title: string;
  doi: string;
  description: string;
  numNeurons: number;
  numTrials: number;
  samplingRate: number;
  brainRegion: string;
  species: string;
}

// Figshare dataset DOI for the hippocampal CA1 VR dataset
// Ref: https://doi.org/10.6084/m9.figshare.c.3911911
export const FIGSHARE_DATASET = {
  doi: '10.6084/m9.figshare.c.3911911',
  title: 'Hippocampal CA1 and entorhinal cortex neurons during VR navigation',
  description:
    'Simultaneous electrophysiological recordings of hippocampal CA1 and entorhinal cortex neurons in mice during virtual reality navigation tasks.',
  samplingRate: 30000,
  brainRegion: 'CA1',
  species: 'Mus musculus',
};

/**
 * Generate synthetic behavior data for demonstration
 * Simulates mouse running on a linear track in VR
 */
export function generateBehaviorData(numTrials: number, trialDuration: number): TrialData[] {
  const trials: TrialData[] = [];
  const trackLength = 200; // cm

  for (let t = 0; t < numTrials; t++) {
    const startTime = t * trialDuration;
    const endTime = startTime + trialDuration;
    const numSamples = Math.floor(trialDuration * 0.03); // ~30 Hz sampling

    const behaviorData: BehaviorData[] = [];
    for (let i = 0; i < numSamples; i++) {
      const progress = i / numSamples;
      // Simulate back-and-forth running on linear track
      const pos = trackLength * 0.5 * (1 + Math.sin(progress * Math.PI * 4 + Math.random() * 0.3));

      behaviorData.push({
        timestamp: startTime + i * (trialDuration / numSamples),
        position: { x: pos, y: 5 + Math.random() * 2 },
        velocity: 10 + Math.random() * 20,
        headDirection: pos > trackLength / 2 ? 0 : Math.PI,
        lickCount: Math.random() > 0.9 ? 1 : 0,
      });
    }

    // Generate synthetic neural spikes
    const neuralData: NeuralSpike[] = [];
    const numNeurons = 50 + Math.floor(Math.random() * 20);
    for (let n = 0; n < numNeurons; n++) {
      const spikeTimes: number[] = [];
      const baseRate = 1 + Math.random() * 10; // Hz
      const preferredPosition = Math.random() * trackLength;

      for (let ts = startTime; ts < endTime; ts += 0.005) {
        // Place-cell-like firing: higher rate near preferred position
        const posAtTime = trackLength * 0.5 * (1 + Math.sin(((ts - startTime) / trialDuration) * Math.PI * 4));
        const distToPreferred = Math.abs(posAtTime - preferredPosition);
        const placeFieldSigma = 15;
        const modulatedRate =
          baseRate * Math.exp(-(distToPreferred * distToPreferred) / (2 * placeFieldSigma * placeFieldSigma));

        if (Math.random() < modulatedRate * 0.005) {
          spikeTimes.push(ts);
        }
      }

      neuralData.push({
        neuronId: n,
        spikeTimes,
        clusterQuality: Math.random() > 0.1 ? 'good' : 'mua',
      });
    }

    trials.push({
      trialId: t,
      startTime,
      endTime,
      vrPosition: { x: Math.random() * trackLength, y: 5 },
      rewardGiven: Math.random() > 0.5,
      behaviorData,
      neuralData,
    });
  }

  return trials;
}

/**
 * Compute firing rate from spike times
 */
export function computeFiringRate(
  spikeTimes: number[],
  windowStart: number,
  windowEnd: number,
  binSize: number = 0.1
): { timeBins: number[]; firingRates: number[] } {
  const timeBins: number[] = [];
  const firingRates: number[] = [];

  for (let t = windowStart; t < windowEnd; t += binSize) {
    const spikeCount = spikeTimes.filter((st) => st >= t && st < t + binSize).length;
    timeBins.push(t);
    firingRates.push(spikeCount / binSize);
  }

  return { timeBins, firingRates };
}

/**
 * Compute spatial firing rate map (place field)
 */
export function computeSpatialRateMap(
  spikeTimes: number[],
  positions: { x: number; y: number }[],
  positionTimes: number[],
  gridSize: number,
  binCount: number = 50
): number[][] {
  const rateMap: number[][] = Array.from({ length: binCount }, () => Array(binCount).fill(0));
  const occupancyMap: number[][] = Array.from({ length: binCount }, () => Array(binCount).fill(0));

  // Count spikes per bin
  for (const st of spikeTimes) {
    // Find closest position sample
    let closestIdx = 0;
    let minDist = Infinity;
    for (let i = 0; i < positionTimes.length; i++) {
      const dist = Math.abs(positionTimes[i] - st);
      if (dist < minDist) {
        minDist = dist;
        closestIdx = i;
      }
    }
    if (minDist > 0.5) continue;

    const binX = Math.floor((positions[closestIdx].x / gridSize) * binCount);
    const binY = Math.floor((positions[closestIdx].y / gridSize) * binCount);
    if (binX >= 0 && binX < binCount && binY >= 0 && binY < binCount) {
      rateMap[binY][binX]++;
    }
  }

  // Compute occupancy
  for (let i = 0; i < positions.length; i++) {
    const binX = Math.floor((positions[i].x / gridSize) * binCount);
    const binY = Math.floor((positions[i].y / gridSize) * binCount);
    if (binX >= 0 && binX < binCount && binY >= 0 && binY < binCount) {
      occupancyMap[binY][binX] += 0.03; // ~30Hz sampling
    }
  }

  // Normalize
  for (let y = 0; y < binCount; y++) {
    for (let x = 0; x < binCount; x++) {
      if (occupancyMap[y][x] > 0.1) {
        rateMap[y][x] /= occupancyMap[y][x];
      }
    }
  }

  return rateMap;
}

/**
 * Preprocess data for model input
 * Normalize and reshape behavioral + neural data
 */
export function preprocessForModel(
  trials: TrialData[],
  sequenceLength: number = 10,
  frameSize: number = 64
): {
  visualInput: number[][][][][];
  neuralOutput: number[][];
  metadata: { numTrials: number; numNeurons: number };
} {
  const numNeurons = Math.max(...trials.flatMap((t) => t.neuralData.map((n) => n.neuronId))) + 1;

  const sequences: number[][][][][] = [];
  const outputs: number[][] = [];

  for (const trial of trials) {
    const behavior = trial.behaviorData;
    const windowSize = Math.floor(behavior.length / 4);

    for (let start = 0; start < behavior.length - windowSize - sequenceLength; start += sequenceLength) {
      const frames: number[][][][] = [];
      const firingRates: number[] = new Array(numNeurons).fill(0);

      for (let seq = 0; seq < sequenceLength; seq++) {
        const idx = start + seq;
        const pos = behavior[idx].position;

        // Create a simple "visual frame" from position
        const frame: number[][][] = [];
        for (let y = 0; y < frameSize; y++) {
          const row: number[][] = [];
          for (let x = 0; x < frameSize; x++) {
            const fx = (x / frameSize) * 200;
            const fy = (y / frameSize) * 10;
            const dist = Math.sqrt((fx - pos.x) ** 2 + (fy - pos.y) ** 2);
            const intensity = Math.exp(-dist * dist / 200);
            row.push([intensity, intensity * 0.5, intensity * 0.2]);
          }
          frame.push(row);
        }
        frames.push(frame);
      }

      // Compute firing rates for the window
      const windowEnd = behavior[start + sequenceLength - 1].timestamp;
      const windowStart = behavior[start].timestamp;
      for (const neuron of trial.neuralData) {
        const spikeCount = neuron.spikeTimes.filter(
          (st) => st >= windowStart && st < windowEnd
        ).length;
        firingRates[neuron.neuronId] = spikeCount / (windowEnd - windowStart);
      }

      sequences.push(frames);
      outputs.push(firingRates);
    }
  }

  return {
    visualInput: sequences,
    neuralOutput: outputs,
    metadata: { numTrials: trials.length, numNeurons },
  };
}