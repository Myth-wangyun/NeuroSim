'use client';

import { useEffect, useRef } from 'react';

interface TrainingChartProps {
  lossHistory: number[];
  valLossHistory: number[];
  maeHistory?: number[];
  valMaeHistory?: number[];
  width?: number;
  height?: number;
}

export function TrainingChart({
  lossHistory,
  valLossHistory,
  maeHistory,
  valMaeHistory,
}: TrainingChartProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || lossHistory.length === 0) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const w = rect.width;
    const h = rect.height;
    const margin = { top: 15, right: 15, bottom: 30, left: 50 };
    const plotW = w - margin.left - margin.right;
    const plotH = h - margin.top - margin.bottom;

    ctx.fillStyle = '#141b2d';
    ctx.fillRect(0, 0, w, h);

    const allValues = [...lossHistory, ...valLossHistory, ...(maeHistory || []), ...(valMaeHistory || [])];
    const allFinite = allValues.filter((v) => isFinite(v));
    const yMin = 0;
    const yMax = Math.max(...allFinite) * 1.15;

    const scaleX = (i: number) => margin.left + (i / (lossHistory.length - 1)) * plotW;
    const scaleY = (v: number) => margin.top + plotH - ((v - yMin) / (yMax - yMin)) * plotH;

    // Grid
    ctx.strokeStyle = 'rgba(255,255,255,0.05)';
    ctx.lineWidth = 0.5;
    for (let i = 0; i <= 4; i++) {
      const y = margin.top + (plotH / 4) * i;
      ctx.beginPath();
      ctx.moveTo(margin.left, y);
      ctx.lineTo(w - margin.right, y);
      ctx.stroke();

      ctx.fillStyle = 'rgba(255,255,255,0.3)';
      ctx.font = '9px Inter, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText((yMax - (yMax / 4) * i).toFixed(3), margin.left - 8, y + 3);
    }

    // Draw loss lines
    drawLine(ctx, lossHistory, scaleX, scaleY, '#00e5a0', 2);
    drawLine(ctx, valLossHistory, scaleX, scaleY, '#4da6ff', 2);

    // MAE lines
    if (maeHistory && maeHistory.length > 0) {
      drawLine(ctx, maeHistory, scaleX, scaleY, 'rgba(0,229,160,0.4)', 1, true);
    }
    if (valMaeHistory && valMaeHistory.length > 0) {
      drawLine(ctx, valMaeHistory, scaleX, scaleY, 'rgba(77,166,255,0.4)', 1, true);
    }

    // Labels
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.font = '10px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Epoch', w / 2, h - 6);

    // Legend
    const legendY = margin.top + 5;
    [
      { label: 'Train Loss', color: '#00e5a0' },
      { label: 'Val Loss', color: '#4da6ff' },
    ].forEach((item, idx) => {
      const lx = margin.left + idx * 110;
      ctx.fillStyle = item.color;
      ctx.fillRect(lx, legendY, 12, 3);
      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      ctx.textAlign = 'left';
      ctx.fillText(item.label, lx + 16, legendY + 5);
    });

  }, [lossHistory, valLossHistory, maeHistory, valMaeHistory]);

  return (
    <canvas
      ref={canvasRef}
      className="w-full rounded-lg"
      style={{ minHeight: '280px' }}
    />
  );
}

function drawLine(
  ctx: CanvasRenderingContext2D,
  data: number[],
  scaleX: (i: number) => number,
  scaleY: (v: number) => number,
  color: string,
  width: number,
  dashed = false
) {
  if (data.length === 0) return;

  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineJoin = 'round';
  if (dashed) ctx.setLineDash([4, 4]);
  else ctx.setLineDash([]);

  ctx.beginPath();
  for (let i = 0; i < data.length; i++) {
    const x = scaleX(i);
    const y = scaleY(isFinite(data[i]) ? data[i] : 0);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.setLineDash([]);
}