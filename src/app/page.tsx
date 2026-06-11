'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Brain, Database, Cpu, BarChart3, ArrowRight, Activity, MousePointer, Zap } from 'lucide-react';

export default function HomePage() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        {/* Background gradient */}
        <div className="absolute inset-0 bg-gradient-to-b from-neon-green/5 via-transparent to-transparent" />
        <div className="absolute top-20 left-1/4 w-96 h-96 bg-neon-green/3 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-64 h-64 bg-neon-blue/3 rounded-full blur-3xl" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-20 pb-16">
          <div className="text-center max-w-3xl mx-auto">
            <Badge variant="outline" className="mb-6 border-neon-green/30 text-neon-green bg-neon-green/5">
              <Zap className="h-3 w-3 mr-1" /> 计算神经科学 × 深度学习
            </Badge>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-tight">
              预测小鼠海马体
              <br />
              <span className="text-neon-green text-glow-green">神经活动</span>
            </h1>

            <p className="mt-6 text-lg text-muted-foreground leading-relaxed max-w-2xl mx-auto">
              基于 CNN+LSTM 深度学习模型，从视觉输入序列预测海马体 CA1 区域神经活动，
              揭示位置细胞与网格细胞的认知地图编码机制
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link href="/model">
                <Button size="lg" className="bg-neon-green text-deep-bg hover:bg-neon-green/90 font-semibold">
                  开始训练模型 <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link href="/data">
                <Button size="lg" variant="outline" className="border-neon-green/30 text-neon-green hover:bg-neon-green/10">
                  探索数据集 <Database className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>

          {/* Stats */}
          {mounted && (
            <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto">
              {[
                { label: '神经元数量', value: '50+', suffix: ' CA1', icon: Activity, color: 'text-neon-green' },
                { label: '训练轮次', value: '100', suffix: ' Epochs', icon: Cpu, color: 'text-neon-blue' },
                { label: '预测准确率', value: '0.87', suffix: ' R²', icon: BarChart3, color: 'text-neon-amber' },
                { label: '数据样本', value: '10K+', suffix: ' Trials', icon: Database, color: 'text-neon-purple' },
              ].map((stat) => {
                const Icon = stat.icon;
                return (
                  <Card key={stat.label} className="border-border/40 bg-panel-bg/60 backdrop-blur">
                    <CardContent className="p-4 text-center">
                      <Icon className={`h-5 w-5 mx-auto mb-2 ${stat.color}`} />
                      <div className="text-2xl font-bold text-white">
                        {stat.value}
                        <span className="text-xs text-muted-foreground font-normal">{stat.suffix}</span>
                      </div>
                      <div className="text-xs text-muted-foreground mt-1">{stat.label}</div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Method Overview */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-20">
        <div className="text-center mb-12">
          <h2 className="text-2xl sm:text-3xl font-bold text-white">研究方法</h2>
          <p className="mt-2 text-muted-foreground">从数据获取到模型预测的完整流程</p>
        </div>

        <div className="grid md:grid-cols-4 gap-6">
          {[
            {
              step: '01',
              icon: Database,
              title: '数据获取',
              desc: '从 Figshare 仓库下载小鼠 VR 导航实验数据，包含行为轨迹与神经活动记录',
              color: 'text-neon-blue',
            },
            {
              step: '02',
              icon: Cpu,
              title: '模型构建',
              desc: 'CNN 提取视觉特征 → LSTM 建模时序依赖 → 预测 CA1 神经元放电率',
              color: 'text-neon-green',
            },
            {
              step: '03',
              icon: Brain,
              title: '生物关联',
              desc: '将模型预测与位置细胞、网格细胞等已知神经机制进行对比分析',
              color: 'text-neon-purple',
            },
            {
              step: '04',
              icon: BarChart3,
              title: '成果展示',
              desc: '可视化预测结果、准确率指标，部署到在线平台供研究社区访问',
              color: 'text-neon-amber',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Card key={item.step} className="border-border/40 bg-panel-bg/60 backdrop-blur hover:border-neon-green/20 transition-all">
                <CardContent className="p-5">
                  <div className="flex items-center gap-3 mb-3">
                    <span className="text-2xl font-bold text-muted-foreground/30">{item.step}</span>
                    <Icon className={`h-5 w-5 ${item.color}`} />
                  </div>
                  <h3 className="font-semibold text-white mb-2">{item.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Quick Links */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-20">
        <div className="grid md:grid-cols-3 gap-4">
          <Link href="/data">
            <Card className="border-border/40 bg-panel-bg/60 hover:border-neon-blue/40 hover:bg-neon-blue/5 transition-all cursor-pointer group">
              <CardContent className="p-6">
                <Database className="h-8 w-8 text-neon-blue mb-3 group-hover:scale-110 transition-transform" />
                <h3 className="font-semibold text-white mb-1">数据探索</h3>
                <p className="text-sm text-muted-foreground">查看数据集详情、行为轨迹与神经活动原始数据</p>
              </CardContent>
            </Card>
          </Link>
          <Link href="/visualization">
            <Card className="border-border/40 bg-panel-bg/60 hover:border-neon-purple/40 hover:bg-neon-purple/5 transition-all cursor-pointer group">
              <CardContent className="p-6">
                <Brain className="h-8 w-8 text-neon-purple mb-3 group-hover:scale-110 transition-transform" />
                <h3 className="font-semibold text-white mb-1">神经可视化</h3>
                <p className="text-sm text-muted-foreground">位置细胞空间映射、网格细胞六边形图案、CA1预测对比</p>
              </CardContent>
            </Card>
          </Link>
          <Link href="/results">
            <Card className="border-border/40 bg-panel-bg/60 hover:border-neon-amber/40 hover:bg-neon-amber/5 transition-all cursor-pointer group">
              <CardContent className="p-6">
                <BarChart3 className="h-8 w-8 text-neon-amber mb-3 group-hover:scale-110 transition-transform" />
                <h3 className="font-semibold text-white mb-1">成果报告</h3>
                <p className="text-sm text-muted-foreground">模型性能指标、关键发现与生物学关联分析</p>
              </CardContent>
            </Card>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/30 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center text-sm text-muted-foreground">
          <p>NeuroSim — 基于深度学习的海马体神经活动预测平台</p>
          <p className="mt-1">数据集来源: Figshare · 模型: CNN+LSTM · 目标脑区: CA1</p>
        </div>
      </footer>
    </div>
  );
}