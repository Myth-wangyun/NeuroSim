'use client';

interface ModelArchDiagramProps {
  config: {
    inputShape: string;
    convFilters: [number, number];
    lstmUnits: number;
    denseUnits: number;
    outputUnits: number;
  };
}

export function ModelArchDiagram({ config }: ModelArchDiagramProps) {
  const layers = [
    { name: 'Visual Input', detail: config.inputShape, color: '#4da6ff', width: '100%' },
    { name: 'Conv2D', detail: `${config.convFilters[0]} filters, 3×3`, color: '#00e5a0', width: '85%' },
    { name: 'MaxPool', detail: '2×2', color: '#00e5a0', width: '70%' },
    { name: 'Conv2D', detail: `${config.convFilters[1]} filters, 3×3`, color: '#00e5a0', width: '70%' },
    { name: 'MaxPool', detail: '2×2', color: '#00e5a0', width: '55%' },
    { name: 'GlobalAvgPool', detail: 'Feature Vector', color: '#ff8c42', width: '50%' },
    { name: 'TimeDistributed CNN', detail: 'Per-frame processing', color: '#b388ff', width: '50%' },
    { name: 'LSTM Layer 1', detail: `${config.lstmUnits} units`, color: '#00e5a0', width: '55%' },
    { name: 'LSTM Layer 2', detail: `${Math.floor(config.lstmUnits / 2)} units`, color: '#00e5a0', width: '50%' },
    { name: 'Dense', detail: `${config.denseUnits} units, ReLU`, color: '#ff8c42', width: '45%' },
    { name: 'Dropout', detail: '0.3', color: '#ef4444', width: '40%' },
    { name: 'Output', detail: `${config.outputUnits} neurons firing rate`, color: '#22c55e', width: '35%' },
  ];

  return (
    <div className="flex flex-col items-center gap-1 py-4">
      {layers.map((layer, idx) => (
        <div key={idx} className="flex items-center gap-3 w-full max-w-md">
          {/* Arrow connector */}
          {idx > 0 && (
            <div className="flex justify-center w-12">
              <svg width="20" height="24" viewBox="0 0 20 24">
                <line x1="10" y1="0" x2="10" y2="16" stroke="rgba(255,255,255,0.15)" strokeWidth="1" />
                <polygon points="4,16 16,16 10,24" fill="rgba(255,255,255,0.15)" />
              </svg>
            </div>
          )}
          {idx === 0 && <div className="w-12" />}

          {/* Layer box */}
          <div
            className="flex-1 rounded-md px-3 py-2 border transition-all hover:brightness-125"
            style={{
              borderColor: layer.color + '40',
              background: layer.color + '10',
              maxWidth: layer.width,
            }}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold" style={{ color: layer.color }}>
                {layer.name}
              </span>
              <span className="text-[10px] text-muted-foreground">{layer.detail}</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}