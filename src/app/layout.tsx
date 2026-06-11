import type { Metadata } from 'next';
import { Inspector } from 'react-dev-inspector';
import './globals.css';
import { NavBar } from '@/components/NavBar';

export const metadata: Metadata = {
  title: {
    default: 'NeuroSim | 海马体神经活动预测平台',
    template: '%s | NeuroSim',
  },
  description:
    '基于深度学习的生物机制与神经科学模拟平台——使用CNN+LSTM模型预测小鼠海马体CA1区域神经活动，可视化位置细胞与网格细胞编码机制。',
  keywords: [
    '神经科学',
    '深度学习',
    '海马体',
    '位置细胞',
    '网格细胞',
    'CNN',
    'LSTM',
    '神经活动预测',
    '计算神经科学',
    '认知地图',
  ],
  authors: [{ name: 'NeuroSim Team' }],
  openGraph: {
    title: 'NeuroSim | 海马体神经活动预测平台',
    description:
      '基于深度学习的生物机制与神经科学模拟平台，探索认知地图编码机制。',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN" className="dark">
      <body className="min-h-screen bg-deep-bg antialiased">
        <Inspector />
        <NavBar />
        <main className="pt-16">{children}</main>
      </body>
    </html>
  );
}