'use client';

import { useEffect, useRef, useState } from 'react';
import { generatePlaceCellFields } from '@/lib/neural-model';

interface PlaceCellMapProps {
  gridSize?: number;
  cellCount?: number;
  highlightedCell?: number;
}

export function PlaceCellMap({ gridSize = 200, cellCount = 8, highlightedCell }: PlaceCellMapProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [selectedCell, setSelectedCell] = useState<number | null>(null);
  const [fields, setFields] = useState<ReturnType<typeof generatePlaceCellFields>>([]);

  useEffect(() => {
    setFields(generatePlaceCellFields(cellCount, gridSize));
  }, [cellCount, gridSize]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || fields.length === 0) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const w = rect.width;
    const h = rect.height;

    // Background
    ctx.fillStyle = '#0a0e1a';
    ctx.fillRect(0, 0, w, h);

    // Grid lines
    ctx.strokeStyle = 'rgba(255,255,255,0.03)';
    ctx.lineWidth = 0.5;
    const gridSpacing = 20;
    for (let x = 0; x <= w; x += gridSpacing) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y <= h; y += gridSpacing) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Draw place fields
    fields.forEach((field, idx) => {
      const isHighlighted = highlightedCell === idx || selectedCell === idx;
      const cx = (field.cx / gridSize) * w;
      const cy = (field.cy / gridSize) * h;
      const sigma = (field.sigma / gridSize) * Math.min(w, h);

      // Gaussian blob
      for (let r = sigma * 3; r > 0; r -= 0.5) {
        const alpha = Math.exp(-(r * r) / (2 * sigma * sigma));
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);

        if (isHighlighted) {
          const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
          gradient.addColorStop(0, `rgba(255, 140, 66, ${alpha * 0.9})`);
          gradient.addColorStop(1, 'rgba(255, 140, 66, 0)');
          ctx.fillStyle = gradient;
        } else {
          const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
          gradient.addColorStop(0, `rgba(255, 140, 66, ${alpha * 0.5})`);
          gradient.addColorStop(1, 'rgba(255, 140, 66, 0)');
          ctx.fillStyle = gradient;
        }
        ctx.fill();
      }

      // Cell marker
      ctx.beginPath();
      ctx.arc(cx, cy, isHighlighted ? 6 : 3, 0, Math.PI * 2);
      ctx.fillStyle = isHighlighted ? '#ff8c42' : 'rgba(255,140,66,0.7)';
      ctx.fill();
      ctx.strokeStyle = isHighlighted ? '#fff' : 'rgba(255,255,255,0.3)';
      ctx.lineWidth = isHighlighted ? 2 : 0.5;
      ctx.stroke();

      // Label
      if (isHighlighted) {
        ctx.fillStyle = '#fff';
        ctx.font = '11px Inter, sans-serif';
        ctx.fillText(`Cell #${idx + 1}`, cx + 10, cy - 10);
        ctx.fillText(`${field.maxRate.toFixed(1)} Hz`, cx + 10, cy + 5);
      }
    });

    // Track representation
    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(10, h / 2);
    ctx.lineTo(w - 10, h / 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Legend
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.font = '10px Inter, sans-serif';
    ctx.fillText('Linear Track (VR)', w / 2 - 30, h - 8);
    ctx.fillText('← Track direction →', w / 2 - 35, h / 2 + 15);

    ctx.fillStyle = '#ff8c42';
    ctx.fillRect(w - 120, 10, 10, 10);
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.font = '10px Inter, sans-serif';
    ctx.fillText('Place Fields', w - 108, 19);

  }, [fields, gridSize, highlightedCell, selectedCell]);

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;

    let closest = 0;
    let minDist = Infinity;
    fields.forEach((field, idx) => {
      const cx = (field.cx / gridSize) * rect.width;
      const cy = (field.cy / gridSize) * rect.height;
      const dist = Math.sqrt((mx - cx) ** 2 + (my - cy) ** 2);
      if (dist < minDist) {
        minDist = dist;
        closest = idx;
      }
    });
    if (minDist < 30) {
      setSelectedCell(closest === selectedCell ? null : closest);
    }
  };

  return (
    <canvas
      ref={canvasRef}
      onClick={handleClick}
      className="w-full h-full rounded-lg cursor-crosshair"
      style={{ minHeight: '400px' }}
    />
  );
}