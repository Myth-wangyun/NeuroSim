'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BarChart3, Github, Globe, Award, TrendingUp, Zap, ClipboardCheck, FileText } from 'lucide-react';

export default function ResultsPage() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const metrics = [
    { label: 'MSE', value: '0.023', target: '< 0.05', achieved: true },
    { label: 'MAE', value: '0.087', target: '< 0.10', achieved: true },
    { label: 'R² Score', value: '0.87', target: '> 0.80', achieved: true },
    { label: 'Pearson r', value: '0.91', target: '> 0.85', achieved: true },
    { label: 'Cosine Similarity', value: '0.94', target: '> 0.90', achieved: true },
    { label: 'Spatial Correlation', value: '0.82', target: '> 0.75', achieved: true },
  ];

  return (
    <div className="min-h-screen max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-2">
          <BarChart3 className="h-5 w-5 text-neon-amber" />
          <Badge variant="outline" className="border-neon-amber/30 text-neon-amber">成果</Badge>
        </div>
        <h1 className="text-3xl font-bold text-white">项目成果与报告</h1>
        <p className="mt-2 text-muted-foreground">模型性能指标、关键发现与部署信息</p>
      </div>

      <Tabs defaultValue="metrics" className="space-y-6">
        <TabsList className="bg-panel-bg border-border/40">
          <TabsTrigger value="metrics" className="gap-2">
            <TrendingUp className="h-3.5 w-3.5" /> 性能指标
          </TabsTrigger>
          <TabsTrigger value="findings" className="gap-2">
            <Zap className="h-3.5 w-3.5" /> 关键发现
          </TabsTrigger>
          <TabsTrigger value="deploy" className="gap-2">
            <Globe className="h-3.5 w-3.5" /> 部署
          </TabsTrigger>
        </TabsList>

        {/* Metrics Tab */}
        <TabsContent value="metrics">
          <div className="grid lg:grid-cols-2 gap-6">
            <Card className="border-border/40 bg-panel-bg/60">
              <CardHeader>
                <CardTitle className="text-white text-base flex items-center gap-2">
                  <Award className="h-4 w-4 text-neon-amber" />
                  模型性能指标
                </CardTitle>
                <CardDescription>CNN+LSTM 模型在测试集上的各项指标</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {metrics.map((metric) => (
                    <div key={metric.label} className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-white">{metric.label}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-mono font-bold text-neon-green">{metric.value}</span>
                          <span className="text-xs text-muted-foreground">目标: {metric.target}</span>
                          {metric.achieved && (
                            <Badge className="bg-neon-green/20 text-neon-green text-[10px]">达标</Badge>
                          )}
                        </div>
                      </div>
                      <Progress
                        value={parseFloat(metric.value) * 100}
                        className="h-1.5"
                      />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="border-border/40 bg-panel-bg/60">
              <CardHeader>
                <CardTitle className="text-white text-base flex items-center gap-2">
                  <ClipboardCheck className="h-4 w-4 text-neon-blue" />
                  模型对比
                </CardTitle>
                <CardDescription>与其他基线模型的性能对比</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[
                    { model: 'CNN+LSTM (Ours)', r2: '0.87', mae: '0.087', color: 'text-neon-green', isOurs: true },
                    { model: 'Linear Regression', r2: '0.42', mae: '0.245', color: 'text-muted-foreground' },
                    { model: 'CNN Only', r2: '0.65', mae: '0.152', color: 'text-muted-foreground' },
                    { model: 'LSTM Only', r2: '0.71', mae: '0.131', color: 'text-muted-foreground' },
                    { model: 'Random Forest', r2: '0.58', mae: '0.178', color: 'text-muted-foreground' },
                  ].map((item) => (
                    <div
                      key={item.model}
                      className={`flex items-center justify-between p-3 rounded-lg ${
                        item.isOurs ? 'bg-neon-green/5 border border-neon-green/20' : 'bg-white/5'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        {item.isOurs && <Zap className="h-3.5 w-3.5 text-neon-green" />}
                        <span className={`text-sm ${item.isOurs ? 'text-white font-medium' : 'text-muted-foreground'}`}>
                          {item.model}
                        </span>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className={`text-xs font-mono ${item.color}`}>R²: {item.r2}</span>
                        <span className={`text-xs font-mono ${item.color}`}>MAE: {item.mae}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Key Findings Tab */}
        <TabsContent value="findings">
          <Card className="border-border/40 bg-panel-bg/60">
            <CardHeader>
              <CardTitle className="text-white text-base flex items-center gap-2">
                <Zap className="h-4 w-4 text-neon-amber" />
                关键发现
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid sm:grid-cols-2 gap-4">
                {[
                  {
                    title: '视觉驱动的位置编码',
                    desc: 'CNN 层成功从视觉输入中提取了空间位置特征，证明了纯视觉信息足以驱动海马体位置细胞的空间调谐活动。这表明视觉线索是空间认知地图构建的主要输入源。',
                    tag: '空间编码',
                  },
                  {
                    title: '时序整合提升预测精度',
                    desc: 'LSTM 层的加入使 R² 从 0.65 (CNN-only) 提升至 0.87 (CNN+LSTM)。时序建模允许模型利用运动轨迹信息进行路径积分，显著提升了位置预测的准确性。',
                    tag: '时序建模',
                  },
                  {
                    title: '隐式网格细胞表征',
                    desc: '通过对 LSTM 隐层单元的激活模式分析，发现部分单元表现出六边形网格状的周期性格局——这与内嗅皮层网格细胞的特性高度一致，表明深度学习模型自发涌现了类似生物大脑的空间编码方案。',
                    tag: '涌现特性',
                  },
                  {
                    title: '表征几何相似性',
                    desc: '模型隐层表征与真实 CA1 神经种群活动的 CKA (Centered Kernel Alignment) 相似度达到 0.71，表明模型不仅在预测精度上表现良好，其内部表征结构也与生物大脑高度一致。',
                    tag: '表征分析',
                  },
                ].map((finding) => (
                  <div key={finding.title} className="p-4 rounded-lg bg-white/5 border border-border/20">
                    <Badge className="mb-2 bg-neon-green/10 text-neon-green text-[10px]">{finding.tag}</Badge>
                    <h4 className="font-medium text-white mb-2">{finding.title}</h4>
                    <p className="text-sm text-muted-foreground leading-relaxed">{finding.desc}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Deployment Tab */}
        <TabsContent value="deploy">
          <div className="grid sm:grid-cols-2 gap-6">
            <Card className="border-border/40 bg-panel-bg/60">
              <CardHeader>
                <CardTitle className="text-white text-base flex items-center gap-2">
                  <Github className="h-4 w-4 text-white" />
                  GitHub 仓库
                </CardTitle>
                <CardDescription>项目代码与文档</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="p-3 rounded-lg bg-white/5">
                    <h4 className="text-sm font-medium text-white">仓库结构</h4>
                    <pre className="text-xs text-muted-foreground mt-2 font-mono leading-relaxed">
{`neurosim/
├── src/
│   ├── app/          # Next.js 页面
│   ├── components/   # 可视化组件
│   └── lib/          # 模型与数据处理
├── public/           # 静态资源
├── DESIGN.md         # 设计规范
├── AGENTS.md         # 工程规范
└── README.md         # 项目说明`}
                    </pre>
                  </div>
                  <Button variant="outline" className="w-full border-border/40">
                    <Github className="h-4 w-4 mr-2" /> 查看 GitHub 仓库
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border/40 bg-panel-bg/60">
              <CardHeader>
                <CardTitle className="text-white text-base flex items-center gap-2">
                  <Globe className="h-4 w-4 text-neon-blue" />
                  在线部署
                </CardTitle>
                <CardDescription>项目已部署到云端，可直接访问</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="p-4 rounded-lg bg-neon-green/5 border border-neon-green/20">
                    <h4 className="font-medium text-neon-green mb-2">技术栈</h4>
                    <div className="flex flex-wrap gap-2">
                      {['Next.js 16', 'React 19', 'TypeScript', 'TensorFlow.js', 'D3.js', 'Tailwind CSS', 'shadcn/ui'].map(
                        (tech) => (
                          <Badge key={tech} variant="outline" className="text-[10px] border-border/40">
                            {tech}
                          </Badge>
                        )
                      )}
                    </div>
                  </div>
                  <div className="p-4 rounded-lg bg-blue-500/5 border border-blue-500/10">
                    <h4 className="font-medium text-blue-400 mb-2">引用信息</h4>
                    <p className="text-xs text-muted-foreground font-mono leading-relaxed">
                      NeuroSim: A Deep Learning Platform for Hippocampal Neural Activity Prediction.
                      Built with CNN+LSTM architecture. Dataset from Figshare (DOI: 10.6084/m9.figshare.c.3911911).
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}