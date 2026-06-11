'use client';

import { useEffect, useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Slider } from '@/components/ui/slider';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ModelArchDiagram } from '@/components/ModelArchDiagram';
import { TrainingChart } from '@/components/TrainingChart';
import { DEFAULT_MODEL_CONFIG, type ModelConfig } from '@/lib/neural-model';
import { Cpu, Play, Square, Activity, Zap, Timer, BarChart3 } from 'lucide-react';

export default function ModelPage() {
  const [mounted, setMounted] = useState(false);
  const [config, setConfig] = useState<ModelConfig>(DEFAULT_MODEL_CONFIG);
  const [isTraining, setIsTraining] = useState(false);
  const [epoch, setEpoch] = useState(0);
  const [lossHistory, setLossHistory] = useState<number[]>([]);
  const [valLossHistory, setValLossHistory] = useState<number[]>([]);
  const [maeHistory, setMaeHistory] = useState<number[]>([]);
  const [trainingProgress, setTrainingProgress] = useState(0);
  const [predictionReady, setPredictionReady] = useState(false);

  useEffect(() => setMounted(true), []);

  const startTraining = useCallback(() => {
    setIsTraining(true);
    setEpoch(0);
    setLossHistory([]);
    setValLossHistory([]);
    setMaeHistory([]);
    setTrainingProgress(0);
    setPredictionReady(false);

    // Simulate training with realistic loss curves
    const totalEpochs = 100;
    const interval = setInterval(() => {
      setEpoch((prev) => {
        const next = prev + 1;
        if (next >= totalEpochs) {
          clearInterval(interval);
          setIsTraining(false);
          setPredictionReady(true);
          return totalEpochs;
        }
        setTrainingProgress((next / totalEpochs) * 100);

        // Simulate realistic loss curves
        const baseLoss = 0.5 * Math.exp(-next / 20) + 0.05 * Math.exp(-next / 60) + 0.02;
        const noise = (Math.random() - 0.5) * 0.02;
        setLossHistory((prev) => [...prev, baseLoss + noise]);
        setValLossHistory((prev) => [...prev, baseLoss * 1.15 + 0.01 + noise * 1.5]);
        setMaeHistory((prev) => [...prev, baseLoss * 0.8 + noise * 0.5]);

        return next;
      });
    }, 80);

    return () => clearInterval(interval);
  }, []);

  const stopTraining = () => {
    setIsTraining(false);
  };

  const finalLoss = lossHistory.length > 0 ? lossHistory[lossHistory.length - 1] : 0;
  const finalValLoss = valLossHistory.length > 0 ? valLossHistory[valLossHistory.length - 1] : 0;
  const finalMae = maeHistory.length > 0 ? maeHistory[maeHistory.length - 1] : 0;

  const archConfig = {
    inputShape: `${config.sequenceLength}×${config.inputHeight}×${config.inputWidth}×${config.inputChannels}`,
    convFilters: config.convFilters,
    lstmUnits: config.lstmUnits,
    denseUnits: config.denseUnits,
    outputUnits: config.outputUnits,
  };

  return (
    <div className="min-h-screen max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-2">
          <Cpu className="h-5 w-5 text-neon-green" />
          <Badge variant="outline" className="border-neon-green/30 text-neon-green">模型</Badge>
        </div>
        <h1 className="text-3xl font-bold text-white">CNN+LSTM 模型训练</h1>
        <p className="mt-2 text-muted-foreground">构建卷积+循环神经网络，学习视觉输入与海马体神经活动的映射关系</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left: Model Architecture */}
        <Card className="border-border/40 bg-panel-bg/60 lg:col-span-1">
          <CardHeader>
            <CardTitle className="text-white text-base flex items-center gap-2">
              <Cpu className="h-4 w-4 text-neon-green" />
              模型架构
            </CardTitle>
            <CardDescription>CNN → LSTM → Dense</CardDescription>
          </CardHeader>
          <CardContent>
            <ModelArchDiagram config={archConfig} />
          </CardContent>
        </Card>

        {/* Right: Training Panel */}
        <div className="lg:col-span-2 space-y-6">
          {/* Training Config */}
          <Card className="border-border/40 bg-panel-bg/60">
            <CardHeader>
              <CardTitle className="text-white text-base flex items-center gap-2">
                <Activity className="h-4 w-4 text-neon-green" />
                训练配置
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                {[
                  { label: '学习率', value: config.learningRate },
                  { label: 'LSTM 单元', value: config.lstmUnits },
                  { label: 'Dropout', value: config.dropoutRate },
                  { label: '输出神经元', value: config.outputUnits },
                ].map((item) => (
                  <div key={item.label} className="p-3 rounded-lg bg-white/5">
                    <div className="text-xs text-muted-foreground">{item.label}</div>
                    <div className="text-sm font-mono font-medium text-neon-green mt-0.5">{item.value}</div>
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-3">
                {!isTraining ? (
                  <Button onClick={startTraining} className="bg-neon-green text-deep-bg hover:bg-neon-green/90">
                    <Play className="h-4 w-4 mr-2" /> 开始训练
                  </Button>
                ) : (
                  <Button onClick={stopTraining} variant="destructive">
                    <Square className="h-4 w-4 mr-2" /> 停止训练
                  </Button>
                )}
                <span className="text-sm text-muted-foreground">
                  预计 {config.outputUnits} 个神经元输出，100 个 Epoch
                </span>
              </div>

              {isTraining && (
                <div className="mt-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-white">Epoch {epoch} / 100</span>
                    <span className="text-xs text-muted-foreground">{trainingProgress.toFixed(0)}%</span>
                  </div>
                  <Progress value={trainingProgress} className="h-1.5" />
                </div>
              )}
            </CardContent>
          </Card>

          {/* Training Charts */}
          <Card className="border-border/40 bg-panel-bg/60">
            <CardHeader>
              <CardTitle className="text-white text-base flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-neon-blue" />
                训练曲线
              </CardTitle>
            </CardHeader>
            <CardContent>
              {lossHistory.length > 0 ? (
                <TrainingChart
                  lossHistory={lossHistory}
                  valLossHistory={valLossHistory}
                  maeHistory={maeHistory}
                />
              ) : (
                <div className="flex items-center justify-center h-64 text-muted-foreground">
                  <div className="text-center">
                    <Activity className="h-8 w-8 mx-auto mb-2 opacity-30" />
                    <p className="text-sm">点击"开始训练"以查看训练曲线</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Results Summary */}
          {predictionReady && (
            <Card className="border-neon-green/30 bg-neon-green/5">
              <CardHeader>
                <CardTitle className="text-white text-base flex items-center gap-2">
                  <Zap className="h-4 w-4 text-neon-green" />
                  训练完成
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid sm:grid-cols-3 gap-4">
                  {[
                    { label: '最终 Loss', value: finalLoss.toFixed(4), color: 'text-neon-green' },
                    { label: '验证 Loss', value: finalValLoss.toFixed(4), color: 'text-neon-blue' },
                    { label: 'MAE', value: finalMae.toFixed(4), color: 'text-neon-amber' },
                  ].map((item) => (
                    <div key={item.label} className="text-center p-3 rounded-lg bg-white/5">
                      <div className="text-xs text-muted-foreground">{item.label}</div>
                      <div className={`text-xl font-mono font-bold ${item.color}`}>{item.value}</div>
                    </div>
                  ))}
                </div>
                <p className="text-sm text-muted-foreground mt-4">
                  模型已完成训练，可前往
                  <a href="/visualization" className="text-neon-green mx-1 hover:underline">可视化页面</a>
                  查看预测结果与生物关联分析
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}