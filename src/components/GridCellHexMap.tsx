'use client';

import { useEffect, useRef } from 'react';
import { generateGridCellFields, gridCellRate } from '@/lib/neural-model';

interface GridCellHexMapProps {
  gridSize?: number;
  cellCount?: number;
}

export function GridCellHexMap({ gridSize = 200, cellCount = 4 }: GridCellHexMapProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const w = rect.width;
    const h = rect.height;
    const fields = generateGridCellFields(cellCount, gridSize);

    // Background
    ctx.fillStyle = '#0a0e1a';
    ctx.fillRect(0, 0, w, h);

    const subW = w / 2;
    const subH = h / 2;

    fields.forEach((field, idx) => {
      const ox = (idx % 2) * subW;
      const oy = Math.floor(idx / 2) * subH;

      // Draw hexagonal firing pattern
      const resolution = 2;
      for (let py = 0; py < subH; py += resolution) {
        for (let px = 0; px < subW; px += resolution) {
          const worldX = (px / subW) * gridSize;
          const worldY = (py / subH) * gridSize;

          const rate = gridCellRate(worldX, worldY, field);
          if (rate < 0.05) continue;

          const alpha = Math.min(1, rate / field.maxRate);
          const r = 179 + alpha * 76;
          const g = 104 + alpha * 151;
          const b = 255;

          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha * 0.85})`;
          ctx.fillRect(ox + px, oy + py, resolution, resolution);
        }
      }

      // Hexagonal overlay
      ctx.strokeStyle = 'rgba(179, 136, 255, 0.15)';
      ctx.lineWidth = 0.5;
      const spacing = (field.spacing / gridSize) * subW;

      for (let y = -spacing; y < subH + spacing; y += spacing * 0.866) {
        const offset = (Math.round(y / (spacing * 0.866)) % 2) * spacing * 0.5;
        for (let x = -spacing + offset; x < subW + spacing; x += spacing) {
          drawHexagon(ctx, ox + x, oy + y, spacing * 0.5);
        }
      }

      // Border
      ctx.strokeStyle = 'rgba(179,136,255,0.25)';
      ctx.lineWidth = 1;
      ctx.strokeRect(ox, oy, subW, subH);

      // Label
      ctx.fillStyle = '#b388ff';
      ctx.font = '11px Inter, sans-serif';
      ctx.fillText(`Grid Cell #${idx + 1}`, ox + 8, oy + 18);
      ctx.fillStyle = 'rgba(255,255,255,0.4)';
      ctx.fillText(`Spacing: ${field.spacing.toFixed(1)}cm`, ox + 8, oy + 34);
    });
  }, [gridSize, cellCount]);

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-full rounded-lg"
      style={{ minHeight: '400px' }}
    />
  );
}

function drawHexagon(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI / 3) * i - Math.PI / 6;
    const x = cx + r * Math.cos(angle);
    const y = cy + r * Math.sin(angle);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.stroke();
}