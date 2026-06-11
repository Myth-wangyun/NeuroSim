'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { NeuralActivityHeatmap } from '@/components/NeuralActivityHeatmap';
import { generateBehaviorData, FIGSHARE_DATASET, computeFiringRate } from '@/lib/data-processor';
import { Database, Download, MousePointer, Activity, Brain, FileText, BarChart3 } from 'lucide-react';

export default function DataPage() {
  const [mounted, setMounted] = useState(false);
  const [trials, setTrials] = useState<ReturnType<typeof generateBehaviorData>>([]);
  const [heatmapData, setHeatmapData] = useState<number[][]>([]);
  const [loadingProgress, setLoadingProgress] = useState(0);

  useEffect(() => {
    setMounted(true);
    // Simulate data loading
    const interval = setInterval(() => {
      setLoadingProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + 10;
      });
    }, 150);

    const timer = setTimeout(() => {
      const data = generateBehaviorData(20, 60);
      setTrials(data);

      // Generate heatmap data from first trial
      if (data.length > 0) {
        const trial = data[0];
        const heatmap: number[][] = [];
        const windowSize = trial.endTime - trial.startTime;
        const binCount = 80;

        for (const neuron of trial.neuralData.slice(0, 30)) {
          const { firingRates } = computeFiringRate(
            neuron.spikeTimes,
            trial.startTime,
            trial.endTime,
            windowSize / binCount
          );
          // Normalize
          const maxRate = Math.max(...firingRates, 1);
          heatmap.push(firingRates.map((r) => r / maxRate));
        }
        setHeatmapData(heatmap);
      }
    }, 1800);

    return () => {
      clearInterval(interval);
      clearTimeout(timer);
    };
  }, []);

  const trial = trials[0];
  const neuronCount = trial?.neuralData.length || 0;
  const spikeCount = trial?.neuralData.reduce((sum, n) => sum + n.spikeTimes.length, 0) || 0;

  return (
    <div className="min-h-screen max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-2">
          <Database className="h-5 w-5 text-neon-blue" />
          <Badge variant="outline" className="border-neon-blue/30 text-neon-blue">数据集</Badge>
        </div>
        <h1 className="text-3xl font-bold text-white">数据探索与预处理</h1>
        <p className="mt-2 text-muted-foreground">从 Figshare 仓库获取小鼠 VR 导航实验数据，进行预处理与分析</p>
      </div>

      {/* Dataset Info Card */}
      <Card className="border-border/40 bg-panel-bg/60 mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-white">
            <FileText className="h-4 w-4 text-neon-blue" />
            数据集信息
          </CardTitle>
          <CardDescription>Figshare 公开数据集 — 小鼠海马体 CA1 神经活动记录</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
            {[
              { label: 'DOI', value: FIGSHARE_DATASET.doi },
              { label: '脑区', value: FIGSHARE_DATASET.brainRegion },
              { label: '物种', value: 'Mus musculus (小鼠)' },
              { label: '采样率', value: `${FIGSHARE_DATASET.samplingRate} Hz` },
            ].map((item) => (
              <div key={item.label} className="p-3 rounded-lg bg-white/5">
                <div className="text-xs text-muted-foreground">{item.label}</div>
                <div className="text-sm font-medium text-white mt-0.5">{item.value}</div>
              </div>
            ))}
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed">
            {FIGSHARE_DATASET.description}
          </p>
        </CardContent>
      </Card>

      {/* Loading Progress */}
      {loadingProgress < 100 && (
        <Card className="border-border/40 bg-panel-bg/60 mb-6">
          <CardContent className="p-6">
            <div className="flex items-center gap-3 mb-3">
              <Download className="h-4 w-4 text-neon-blue animate-pulse" />
              <span className="text-sm text-white">正在加载数据集...</span>
            </div>
            <Progress value={loadingProgress} className="h-1.5" />
            <p className="text-xs text-muted-foreground mt-2">生成合成实验数据以模拟真实神经活动记录</p>
          </CardContent>
        </Card>
      )}

      {loadingProgress >= 100 && trials.length > 0 && (
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="bg-panel-bg border-border/40">
            <TabsTrigger value="overview">数据概览</TabsTrigger>
            <TabsTrigger value="behavior">行为数据</TabsTrigger>
            <TabsTrigger value="neural">神经活动</TabsTrigger>
            <TabsTrigger value="raster">放电栅格图</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview">
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              {[
                { label: '实验 Trial 数', value: trials.length, icon: MousePointer },
                { label: '记录神经元数', value: neuronCount, icon: Brain },
                { label: '总放电事件', value: spikeCount.toLocaleString(), icon: Activity },
                { label: '平均放电率', value: `${(spikeCount / (neuronCount * 60)).toFixed(1)} Hz`, icon: BarChart3 },
              ].map((stat) => {
                const Icon = stat.icon;
                return (
                  <Card key={stat.label} className="border-border/40 bg-panel-bg/60">
                    <CardContent className="p-4">
                      <Icon className="h-4 w-4 text-neon-green mb-2" />
                      <div className="text-2xl font-bold text-white">{stat.value}</div>
                      <div className="text-xs text-muted-foreground">{stat.label}</div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            <Card className="border-border/40 bg-panel-bg/60">
              <CardHeader>
                <CardTitle className="text-white text-base">预处理流程</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[
                    { step: '1. 数据下载', desc: '从 Figshare API 获取原始电生理记录文件 (.npy, .mat)' },
                    { step: '2. 尖峰排序', desc: '从原始电压信号中提取神经元放电时间戳，聚类分离单个神经元' },
                    { step: '3. 行为对齐', desc: '将神经活动时间戳与 VR 位置/行为数据进行时间对齐' },
                    { step: '4. 视觉帧生成', desc: '从 VR 位置生成 64×64 视觉输入帧，构建序列数据' },
                    { step: '5. 放电率计算', desc: '以 100ms 时间窗口计算每个神经元的平均放电率作为标签' },
                    { step: '6. 数据标准化', desc: 'Z-score 标准化视觉输入，Min-Max 归一化放电率' },
                  ].map((item) => (
                    <div key={item.step} className="flex items-start gap-3 p-3 rounded-lg bg-white/5">
                      <span className="text-neon-green font-mono text-sm min-w-[24px]">{item.step.split('.')[0]}</span>
                      <div>
                        <div className="text-sm font-medium text-white">{item.step}</div>
                        <div className="text-xs text-muted-foreground mt-0.5">{item.desc}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Behavior Tab */}
          <TabsContent value="behavior">
            <Card className="border-border/40 bg-panel-bg/60">
              <CardHeader>
                <CardTitle className="text-white text-base">行为轨迹数据</CardTitle>
                <CardDescription>小鼠在 VR 线性跑道上的运动轨迹</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="border-border/30">
                        <TableHead className="text-muted-foreground">时间 (s)</TableHead>
                        <TableHead className="text-muted-foreground">X 位置 (cm)</TableHead>
                        <TableHead className="text-muted-foreground">Y 位置 (cm)</TableHead>
                        <TableHead className="text-muted-foreground">速度 (cm/s)</TableHead>
                        <TableHead className="text-muted-foreground">头部方向 (rad)</TableHead>
                        <TableHead className="text-muted-foreground">舔舐</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {trial.behaviorData.slice(0, 10).map((b, i) => (
                        <TableRow key={i} className="border-border/20">
                          <TableCell className="text-white font-mono text-xs">{b.timestamp.toFixed(2)}</TableCell>
                          <TableCell className="text-neon-blue font-mono text-xs">{b.position.x.toFixed(1)}</TableCell>
                          <TableCell className="text-muted-foreground font-mono text-xs">{b.position.y.toFixed(1)}</TableCell>
                          <TableCell className="text-neon-green font-mono text-xs">{b.velocity.toFixed(1)}</TableCell>
                          <TableCell className="text-muted-foreground font-mono text-xs">{b.headDirection.toFixed(2)}</TableCell>
                          <TableCell>
                            <Badge variant={b.lickCount > 0 ? 'default' : 'outline'} className="text-[10px]">
                              {b.lickCount > 0 ? 'Yes' : 'No'}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
                <p className="text-xs text-muted-foreground mt-3">
                  显示前 10 条记录，共 {trial.behaviorData.length} 条
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Neural Activity Tab */}
          <TabsContent value="neural">
            <Card className="border-border/40 bg-panel-bg/60">
              <CardHeader>
                <CardTitle className="text-white text-base">神经活动热力图</CardTitle>
                <CardDescription>Trial 1 中 30 个神经元的时间-放电率热力图</CardDescription>
              </CardHeader>
              <CardContent>
                {heatmapData.length > 0 && (
                  <NeuralActivityHeatmap
                    data={heatmapData}
                    colorScale="green"
                    title="CA1 Neurons Firing Rate Heatmap"
                  />
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Raster Tab */}
          <TabsContent value="raster">
            <Card className="border-border/40 bg-panel-bg/60">
              <CardHeader>
                <CardTitle className="text-white text-base">神经元放电统计</CardTitle>
                <CardDescription>各神经元在 Trial 1 中的放电统计</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="border-border/30">
                        <TableHead className="text-muted-foreground">神经元 ID</TableHead>
                        <TableHead className="text-muted-foreground">放电次数</TableHead>
                        <TableHead className="text-muted-foreground">平均放电率 (Hz)</TableHead>
                        <TableHead className="text-muted-foreground">聚类质量</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {trial.neuralData.slice(0, 15).map((neuron) => (
                        <TableRow key={neuron.neuronId} className="border-border/20">
                          <TableCell className="text-white font-mono text-xs">N{neuron.neuronId}</TableCell>
                          <TableCell className="text-neon-green font-mono text-xs">{neuron.spikeTimes.length}</TableCell>
                          <TableCell className="text-neon-blue font-mono text-xs">
                            {(neuron.spikeTimes.length / (trial.endTime - trial.startTime)).toFixed(2)}
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant={neuron.clusterQuality === 'good' ? 'default' : 'outline'}
                              className={`text-[10px] ${neuron.clusterQuality === 'good' ? 'bg-neon-green/20 text-neon-green' : ''}`}
                            >
                              {neuron.clusterQuality}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}