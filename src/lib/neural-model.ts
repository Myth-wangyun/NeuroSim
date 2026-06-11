/**
 * CNN+LSTM 混合模型 — 用于预测小鼠海马体 CA1 神经活动
 *
 * 架构:
 *   Input (visual frames) → Conv2D → MaxPool → Conv2D → MaxPool
 *   → Flatten → LSTM → Dense → Output (neural firing rates)
 *
 * 使用 TensorFlow.js Layers API 构建
 */

import * as tf from '@tensorflow/tfjs';

export interface ModelConfig {
  inputHeight: number;
  inputWidth: number;
  inputChannels: number;
  sequenceLength: number;
  convFilters: [number, number];
  kernelSize: number;
  lstmUnits: number;
  denseUnits: number;
  outputUnits: number;
  dropoutRate: number;
  learningRate: number;
}

export const DEFAULT_MODEL_CONFIG: ModelConfig = {
  inputHeight: 64,
  inputWidth: 64,
  inputChannels: 3,
  sequenceLength: 10,
  convFilters: [32, 64],
  kernelSize: 3,
  lstmUnits: 128,
  denseUnits: 64,
  outputUnits: 50,
  dropoutRate: 0.3,
  learningRate: 0.001,
};

export function buildCNN_LSTM_Model(config: ModelConfig): tf.LayersModel {
  const {
    inputHeight,
    inputWidth,
    inputChannels,
    sequenceLength,
    convFilters,
    kernelSize,
    lstmUnits,
    denseUnits,
    outputUnits,
    dropoutRate,
    learningRate,
  } = config;

  // Input: [batch, sequenceLength, height, width, channels]
  const videoInput = tf.input({
    shape: [sequenceLength, inputHeight, inputWidth, inputChannels],
    name: 'visual_input',
  });

  // Process each frame through CNN (TimeDistributed equivalent)
  // Reshape to [batch * sequenceLength, height, width, channels] for CNN
  const batchSize = tf.SymbolicTensor ? -1 : null;
  let x = tf.layers
    .reshape({
      targetShape: [inputHeight, inputWidth, inputChannels],
      name: 'reshape_for_cnn',
    })
    .apply(videoInput) as tf.SymbolicTensor;

  // Apply CNN feature extractor (shared weights across frames)
  const cnn = createCNNFeatureExtractor(
    inputHeight,
    inputWidth,
    inputChannels,
    convFilters,
    kernelSize,
    dropoutRate
  );
  x = cnn.apply(x) as tf.SymbolicTensor;

  // Reshape back to [batch, sequenceLength, featureDim]
  const featureDim = x.shape[x.shape.length - 1];
  x = tf.layers
    .reshape({
      targetShape: [sequenceLength, featureDim],
      name: 'reshape_for_lstm',
    })
    .apply(x) as tf.SymbolicTensor;

  // LSTM layer for temporal dynamics
  x = tf.layers
    .lstm({
      units: lstmUnits,
      returnSequences: true,
      dropout: dropoutRate,
      recurrentDropout: dropoutRate,
      name: 'lstm_1',
    })
    .apply(x) as tf.SymbolicTensor;

  x = tf.layers
    .lstm({
      units: Math.floor(lstmUnits / 2),
      returnSequences: false,
      dropout: dropoutRate,
      name: 'lstm_2',
    })
    .apply(x) as tf.SymbolicTensor;

  // Dense layers for prediction
  x = tf.layers
    .dense({
      units: denseUnits,
      activation: 'relu',
      name: 'dense_1',
    })
    .apply(x) as tf.SymbolicTensor;

  x = tf.layers
    .dropout({ rate: dropoutRate, name: 'dropout_dense' })
    .apply(x) as tf.SymbolicTensor;

  // Output: predicted firing rates for N neurons
  const output = tf.layers
    .dense({
      units: outputUnits,
      activation: 'linear',
      name: 'neural_output',
    })
    .apply(x) as tf.SymbolicTensor;

  const model = tf.model({
    inputs: videoInput,
    outputs: output,
    name: 'CNN_LSTM_Hippocampus',
  });

  model.compile({
    optimizer: tf.train.adam(learningRate),
    loss: 'meanSquaredError',
    metrics: ['mae', tf.metrics.cosineProximity],
  });

  return model;
}

function createCNNFeatureExtractor(
  height: number,
  width: number,
  channels: number,
  filters: [number, number],
  kernelSize: number,
  dropoutRate: number
): tf.LayersModel {
  const input = tf.input({
    shape: [height, width, channels],
    name: 'frame_input',
  });

  let x: tf.SymbolicTensor = input;

  // Conv Block 1
  x = tf.layers
    .conv2d({
      filters: filters[0],
      kernelSize,
      padding: 'same',
      activation: 'relu',
      name: 'conv2d_1',
    })
    .apply(x) as tf.SymbolicTensor;

  x = tf.layers
    .batchNormalization({ name: 'bn_1' })
    .apply(x) as tf.SymbolicTensor;

  x = tf.layers
    .maxPooling2d({ poolSize: 2, strides: 2, name: 'maxpool_1' })
    .apply(x) as tf.SymbolicTensor;

  // Conv Block 2
  x = tf.layers
    .conv2d({
      filters: filters[1],
      kernelSize,
      padding: 'same',
      activation: 'relu',
      name: 'conv2d_2',
    })
    .apply(x) as tf.SymbolicTensor;

  x = tf.layers
    .batchNormalization({ name: 'bn_2' })
    .apply(x) as tf.SymbolicTensor;

  x = tf.layers
    .maxPooling2d({ poolSize: 2, strides: 2, name: 'maxpool_2' })
    .apply(x) as tf.SymbolicTensor;

  // Global average pooling → 1D feature vector per frame
  x = tf.layers
    .globalAveragePooling2d({ name: 'global_avg_pool' })
    .apply(x) as tf.SymbolicTensor;

  x = tf.layers
    .dropout({ rate: dropoutRate, name: 'cnn_dropout' })
    .apply(x) as tf.SymbolicTensor;

  return tf.model({ inputs: input, outputs: x, name: 'CNN_FeatureExtractor' });
}

/**
 * Generate synthetic neural data for demonstration
 * Simulates place-cell-like firing patterns
 */
export function generateSyntheticData(
  numSamples: number,
  config: ModelConfig
): {
  trainX: tf.Tensor;
  trainY: tf.Tensor;
  valX: tf.Tensor;
  valY: tf.Tensor;
} {
  const { sequenceLength, inputHeight, inputWidth, inputChannels, outputUnits } = config;

  const totalSamples = numSamples;
  const valSplit = Math.floor(totalSamples * 0.2);
  const trainSplit = totalSamples - valSplit;

  // Generate synthetic visual sequences
  const allX = tf.randomNormal([
    totalSamples,
    sequenceLength,
    inputHeight,
    inputWidth,
    inputChannels,
  ]);

  // Generate synthetic firing rates with spatial structure
  // Simulate place-cell-like tuning curves
  const spatialTuning = createSpatialTuningTensor(outputUnits, inputHeight, inputWidth);
  const allY = tf.tidy(() => {
    const responses: tf.Tensor[] = [];
    for (let i = 0; i < totalSamples; i++) {
      const frame = allX.slice([i, sequenceLength - 1, 0, 0, 0], [1, 1, inputHeight, inputWidth, inputChannels]);
      const gray = tf.mean(frame.reshape([inputHeight, inputWidth, inputChannels]), -1);
      const response = tf.matMul(
        gray.reshape([1, inputHeight * inputWidth]),
        spatialTuning
      );
      responses.push(response.reshape([1, outputUnits]));
    }
    return tf.concat(responses, 0);
  });

  // Split into train/val
  const trainX = allX.slice([0, 0, 0, 0, 0], [trainSplit, sequenceLength, inputHeight, inputWidth, inputChannels]);
  const trainY = allY.slice([0, 0], [trainSplit, outputUnits]);
  const valX = allX.slice([trainSplit, 0, 0, 0, 0], [valSplit, sequenceLength, inputHeight, inputWidth, inputChannels]);
  const valY = allY.slice([trainSplit, 0], [valSplit, outputUnits]);

  // Cleanup
  allX.dispose();
  allY.dispose();

  return { trainX, trainY, valX, valY };
}

function createSpatialTuningTensor(
  numNeurons: number,
  height: number,
  width: number
): tf.Tensor2D {
  return tf.tidy(() => {
    const tuningCurves: tf.Tensor1D[] = [];
    for (let i = 0; i < numNeurons; i++) {
      const cx = Math.random() * width;
      const cy = Math.random() * height;
      const sigma = 5 + Math.random() * 15;

      const xs = tf.linspace(0, width - 1, width);
      const ys = tf.linspace(0, height - 1, height);

      const xGrid = xs.reshape([1, width]).tile([height, 1]);
      const yGrid = ys.reshape([height, 1]).tile([1, width]);

      const dx = xGrid.sub(tf.scalar(cx));
      const dy = yGrid.sub(tf.scalar(cy));
      const distSq = dx.square().add(dy.square());
      const tuning = distSq.div(tf.scalar(-2 * sigma * sigma)).exp();

      tuningCurves.push(tuning.reshape([height * width]));
    }
    return tf.stack(tuningCurves, 1) as tf.Tensor2D;
  });
}

/**
 * Place cell spatial tuning curve generator
 * Creates Gaussian-like place fields for visualization
 */
export function generatePlaceCellFields(
  numCells: number,
  gridSize: number
): Array<{ cx: number; cy: number; sigma: number; maxRate: number }> {
  const fields: Array<{ cx: number; cy: number; sigma: number; maxRate: number }> = [];
  for (let i = 0; i < numCells; i++) {
    fields.push({
      cx: Math.random() * gridSize,
      cy: Math.random() * gridSize,
      sigma: 3 + Math.random() * 10,
      maxRate: 5 + Math.random() * 20,
    });
  }
  return fields;
}

/**
 * Grid cell hexagonal firing pattern generator
 */
export function generateGridCellFields(
  numCells: number,
  gridSize: number
): Array<{
  phase: [number, number];
  orientation: number;
  spacing: number;
  maxRate: number;
}> {
  const fields: Array<{
    phase: [number, number];
    orientation: number;
    spacing: number;
    maxRate: number;
  }> = [];
  for (let i = 0; i < numCells; i++) {
    fields.push({
      phase: [Math.random() * gridSize, Math.random() * gridSize],
      orientation: Math.random() * Math.PI,
      spacing: 8 + Math.random() * 20,
      maxRate: 5 + Math.random() * 15,
    });
  }
  return fields;
}

/**
 * Compute grid cell firing rate at a given position
 */
export function gridCellRate(
  x: number,
  y: number,
  params: { phase: [number, number]; orientation: number; spacing: number; maxRate: number }
): number {
  const cos60 = Math.cos(Math.PI / 3);
  const sin60 = Math.sin(Math.PI / 3);

  const basisVectors = [
    [1, 0],
    [cos60, sin60],
    [-cos60, sin60],
  ];

  const cosO = Math.cos(params.orientation);
  const sinO = Math.sin(params.orientation);

  let sum = 0;
  for (const [bx, by] of basisVectors) {
    const rx = cosO * bx - sinO * by;
    const ry = sinO * bx + cosO * by;
    const dot = ((x - params.phase[0]) * rx + (y - params.phase[1]) * ry) / params.spacing;
    sum += Math.cos(2 * Math.PI * dot);
  }

  const rate = params.maxRate * Math.max(0, sum / 3);
  return rate;
}