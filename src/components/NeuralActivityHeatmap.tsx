'use client';

import { useEffect, useRef } from 'react';

interface NeuralActivityHeatmapProps {
  data: number[][];
  neuronLabels?: string[];
  timeLabels?: number[];
  title?: string;
  colorScale?: 'green' | 'red-blue' | 'amber';
}

export function NeuralActivityHeatmap({
  data,
  neuronLabels,
  timeLabels,
  title,
  colorScale = 'green',
}: NeuralActivityHeatmapProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || data.length === 0) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const w = rect.width;
    const h = rect.height;
    const margin = { top: 30, right: 20, bottom: 40, left: 50 };
    const plotW = w - margin.left - margin.right;
    const plotH = h - margin.top - margin.bottom;

    const numNeurons = data.length;
    const numTimeBins = data[0]?.length || 0;
    const cellW = plotW / numTimeBins;
    const cellH = plotH / numNeurons;

    // Background
    ctx.fillStyle = '#0a0e1a';
    ctx.fillRect(0, 0, w, h);

    // Color scales
    const getColor = (value: number): string => {
      const t = Math.min(1, Math.max(0, value));
      switch (colorScale) {
        case 'green':
          return `rgba(0, ${Math.floor(100 + t * 155)}, ${Math.floor(80 + t * 80)}, ${0.3 + t * 0.7})`;
        case 'red-blue':
          if (t < 0.5) {
            const b = t * 2;
            return `rgba(${Math.floor(77 * b)}, ${Math.floor(166 * b)}, ${Math.floor(255 * b)}, ${0.3 + b * 0.7})`;
          } else {
            const r = (t - 0.5) * 2;
            return `rgba(${Math.floor(239 * r)}, ${Math.floor(68 * (1 - r))}, ${Math.floor(68 * (1 - r))}, ${0.3 + r * 0.7})`;
          }
        case 'amber':
          return `rgba(255, ${Math.floor(140 - t * 100)}, ${Math.floor(66 - t * 40)}, ${0.3 + t * 0.7})`;
      }
    };

    // Draw cells
    for (let n = 0; n < numNeurons; n++) {
      for (let t = 0; t < numTimeBins; t++) {
        ctx.fillStyle = getColor(data[n][t]);
        ctx.fillRect(margin.left + t * cellW, margin.top + n * cellH, cellW + 0.5, cellH + 0.5);
      }
    }

    // Title
    if (title) {
      ctx.fillStyle = 'rgba(255,255,255,0.8)';
      ctx.font = '13px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(title, w / 2, 16);
    }

    // Axis labels
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.font = '9px Inter, sans-serif';
    ctx.textAlign = 'center';

    if (timeLabels) {
      const step = Math.max(1, Math.floor(numTimeBins / 8));
      for (let t = 0; t < numTimeBins; t += step) {
        const x = margin.left + t * cellW;
        ctx.fillText(timeLabels[t].toFixed(1) + 's', x, h - margin.bottom + 15);
      }
    }

    ctx.textAlign = 'right';
    const neuronStep = Math.max(1, Math.floor(numNeurons / 15));
    for (let n = 0; n < numNeurons; n += neuronStep) {
      const y = margin.top + n * cellH + cellH / 2;
      ctx.fillText(neuronLabels?.[n] || `N${n + 1}`, margin.left - 6, y + 3);
    }

    // Axis titles
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.font = '10px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Time (s)', w / 2, h - 5);
    ctx.save();
    ctx.translate(10, h / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText('Neuron', 0, 0);
    ctx.restore();

  }, [data, neuronLabels, timeLabels, title, colorScale]);

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-full rounded-lg"
      style={{ minHeight: '350px' }}
    />
  );
}