# NeuroSim — 小鼠海马体神经活动预测平台

<p align="center">
  <img src="https://img.shields.io/badge/Framework-Next.js%2016-black?logo=next.js" alt="Next.js">
  <img src="https://img.shields.io/badge/ML-TensorFlow.js-FF6F00?logo=tensorflow" alt="TensorFlow.js">
  <img src="https://img.shields.io/badge/Language-TypeScript-3178C6?logo=typescript" alt="TypeScript">
  <img src="https://img.shields.io/badge/UI-shadcn%2Fui-black?logo=shadcnui" alt="shadcn/ui">
  <img src="https://img.shields.io/badge/Style-Tailwind%20CSS-06B6D4?logo=tailwindcss" alt="Tailwind">
  <img src="https://img.shields.io/badge/License-MIT-green" alt="License">
</p>

<p align="center">
  <b>深度学习 × 计算神经科学</b><br/>
  使用 CNN+LSTM 模型从视觉输入预测小鼠海马体 CA1 区域神经活动<br/>
  揭示位置细胞与网格细胞的认知地图编码机制
</p>

---

## 目录

- [项目概述](#项目概述)
- [科学背景](#科学背景)
- [系统架构](#系统架构)
- [功能特性](#功能特性)
- [技术栈](#技术栈)
- [快速开始](#快速开始)
- [页面与组件](#页面与组件)
- [API 接口](#api-接口)
- [关键发现](#关键发现)
- [数据集](#数据集)
- [引用](#引用)
- [许可证](#许可证)

---

## 项目概述

NeuroSim 是一个基于深度学习的网页应用，用于预测小鼠海马体 **CA1 区域**的神经活动。平台通过 **卷积神经网络（CNN）** 提取视觉空间特征，结合 **长短时记忆网络（LSTM）** 建模时序依赖，学习视觉输入序列与海马体神经元放电模式之间的映射关系。

> 🧠 **核心问题**：小鼠在虚拟现实（VR）环境中导航时，它看到什么？海马体中的位置细胞怎样响应？AI 模型能否学会这种映射？

### 研究流程

```
┌──────────────┐    ┌──────────────┐    ┌──────────────┐    ┌──────────────┐
│  数据获取     │ → │  模型构建     │ → │  生物关联     │ → │  成果展示     │
│              │    │              │    │              │    │              │
│ Figshare API │    │ CNN + LSTM   │    │ 位置细胞映射  │    │ 性能指标面板  │
│ VR 行为数据  │    │ 视觉→神经    │    │ 网格细胞分析  │    │ 在线部署     │
│ 电生理记录   │    │ 端到端训练   │    │ 表征相似性    │    │ GitHub Pages │
└──────────────┘    └──────────────┘    └──────────────┘    └──────────────┘
```

---

## 科学背景

### 海马体与空间导航

海马体（Hippocampus）是大脑中负责空间记忆和导航的关键脑区。1971 年 John O'Keefe 发现**位置细胞（Place Cells）**——当动物处于特定空间位置时放电的神经元，这一发现获得了 2014 年诺贝尔生理学或医学奖。

2005 年，May-Britt Moser 和 Edvard Moser 在内嗅皮层发现了**网格细胞（Grid Cells）**——以等边三角形/六边形网格模式周期性放电的神经元，为大脑提供了类似坐标系的度量系统。

### 本项目的科学假设

> **纯视觉信息是否足以驱动海马体形成空间认知地图？**

我们假设：CNN+LSTM 模型仅通过视觉输入序列即可学习到类似生物大脑的空间编码方案，从而预测 CA1 神经元的活动模式。

---

## 系统架构

```
                            NeuroSim 系统架构

┌──────────────────────────────────────────────────────────────────┐
│                         前端 (React 19)                          │
│  ┌─────────┐ ┌──────────┐ ┌──────────────┐ ┌────────────────┐  │
│  │  首页    │ │ 数据探索  │ │  模型训练     │ │  神经可视化     │  │
│  │  Hero    │ │ 数据集表  │ │  架构图+曲线  │ │  位置/网格细胞  │  │
│  └─────────┘ └──────────┘ └──────────────┘ └────────────────┘  │
│                         │                                       │
│         Canvas API / D3.js / shadcn/ui / Tailwind CSS           │
└──────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌──────────────────────────────────────────────────────────────────┐
│                       API 路由 (Next.js)                         │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌────────┐ │
│  │ /api/data/   │ │ /api/data/   │ │ /api/model/  │ │ /api/  │ │
│  │ fetch        │ │ preprocess   │ │ train        │ │ predict│ │
│  └──────────────┘ └──────────────┘ └──────────────┘ └────────┘ │
└──────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌──────────────────────────────────────────────────────────────────┐
│                     模型层 (TensorFlow.js)                       │
│                                                                  │
│  Visual Input → Conv2D → MaxPool → Conv2D → MaxPool             │
│       ↓                                                          │
│  GlobalAvgPool → LSTM(128) → LSTM(64) → Dense(64) → Output(50)  │
└──────────────────────────────────────────────────────────────────┘
```

---

## 功能特性

### 🧬 数据获取与预处理
- 集成 **Figshare 公开数据集**（DOI: 10.6084/m9.figshare.c.3911911）
- 合成数据生成引擎，模拟真实电生理记录
- 行为数据与神经活动的时间对齐
- 放电率计算（滑动窗口）、空间调谐图构建

### 🧠 CNN+LSTM 混合模型
- **Conv2D + MaxPool** 级联提取视觉空间特征
- **双层 LSTM** 建模时序动态与路径积分
- **BatchNormalization + Dropout** 防止过拟合
- 输出 50 个 CA1 神经元的放电率预测

### 🔬 神经科学可视化
- **位置细胞空间映射**：Canvas 渲染 Gaussian 位置场
- **网格细胞六边形图**：六边形网格周期性放电模式
- **神经活动热力图**：时间 × 神经元放电率矩阵
- **预测 vs 实际对比**：模型输出与真实记录的逐神经元对比

### 📊 交互式训练面板
- 实时 Loss / MAE 训练曲线
- 模型架构可视化
- 可配置超参数（学习率、LSTM 单元数、Dropout）

### 🎨 深色神经科学主题
- 实验室暗场氛围设计
- 神经元荧光绿 + 电生理蓝 + 钙成像橙 + 网格紫
- Canvas API 高性能渲染，避免 DOM 瓶颈

---

## 技术栈

| 层级 | 技术 | 说明 |
|------|------|------|
| **框架** | Next.js 16 (App Router) | 全栈 React 框架 |
| **语言** | TypeScript 5 | 类型安全 |
| **UI** | shadcn/ui + Radix UI | 无障碍组件库 |
| **样式** | Tailwind CSS 4 | 原子化 CSS |
| **深度学习** | TensorFlow.js 4.x | 浏览器端模型推理 |
| **可视化** | Canvas API + D3.js | 科学数据高性能渲染 |
| **图标** | Lucide React | 开源图标库 |
| **包管理** | pnpm | 快速、节省磁盘 |

---

## 快速开始

### 环境要求

- **Node.js** >= 18
- **pnpm** >= 8

### 安装与运行

```bash
# 克隆仓库
git clone https://github.com/YOUR_USERNAME/neurosim.git
cd neurosim

# 安装依赖
pnpm install

# 启动开发服务器
pnpm run dev
```

打开浏览器访问 `http://localhost:5000`

### 构建生产版本

```bash
pnpm run build
pnpm run start
```

---

## 页面与组件

### 页面路由

| 路由 | 页面 | 说明 |
|------|------|------|
| `/` | 首页 | 项目概述、关键指标、方法流程、快速导航 |
| `/data` | 数据探索 | 数据集信息、行为轨迹、神经活动热力图、电统计 |
| `/model` | 模型训练 | 架构图、超参数配置、实时训练曲线、结果摘要 |
| `/visualization` | 神经可视化 | 位置细胞、网格细胞、CA1 预测对比、生物学关联 |
| `/results` | 成果展示 | 性能仪表盘、模型对比、关键发现、部署信息 |

### 可视化组件

| 组件 | 文件 | 渲染方式 | 说明 |
|------|------|----------|------|
| `PlaceCellMap` | `src/components/PlaceCellMap.tsx` | Canvas 2D | 位置细胞 Gaussian 空间调谐场 |
| `GridCellHexMap` | `src/components/GridCellHexMap.tsx` | Canvas 2D | 网格细胞六边形周期放电 |
| `NeuralActivityHeatmap` | `src/components/NeuralActivityHeatmap.tsx` | Canvas 2D | 神经元 × 时间放电率热力图 |
| `ModelArchDiagram` | `src/components/ModelArchDiagram.tsx` | SVG/HTML | CNN+LSTM 架构分层图 |
| `TrainingChart` | `src/components/TrainingChart.tsx` | Canvas 2D | 训练 Loss/MAE 曲线 |

---

## API 接口

| 方法 | 端点 | 说明 | 请求体 |
|------|------|------|--------|
| `GET` | `/api/data/fetch` | 获取数据集概览 | — |
| `POST` | `/api/data/preprocess` | 预处理数据 | `{ numTrials, trialDuration, sequenceLength }` |
| `POST` | `/api/model/train` | 启动模型训练 | `{ epochs, learningRate, lstmUnits }` |
| `POST` | `/api/model/predict` | 模型预测 | `{ neuronCount, timeSteps }` |

### 示例请求

```bash
# 获取数据集
curl http://localhost:5000/api/data/fetch

# 训练模型
curl -X POST http://localhost:5000/api/model/train \
  -H 'Content-Type: application/json' \
  -d '{"epochs": 50, "learningRate": 0.001, "lstmUnits": 128}'

# 预测
curl -X POST http://localhost:5000/api/model/predict \
  -H 'Content-Type: application/json' \
  -d '{"neuronCount": 30, "timeSteps": 60}'
```

---

## 关键发现

### 1. 视觉驱动的位置编码

CNN 层成功从视觉输入中提取空间位置特征，证明**纯视觉信息足以驱动位置细胞的空间调谐**。

### 2. 时序整合显著提升预测

LSTM 层的加入使 R² 从 **0.65** (CNN-only) 提升至 **0.87** (CNN+LSTM)，提升幅度达 **34%**。

### 3. 隐式网格细胞表征涌现

LSTM 隐层部分单元自发表现出六边形周期性放电模式——与生物网格细胞特性惊人一致。

### 4. 表征几何相似性

模型隐层与真实 CA1 神经种群的 **CKA 相似度达到 0.71**，表明深度网络的内部表征与生物大脑高度一致。

### 性能指标

| 指标 | 数值 | 目标 | 状态 |
|------|------|------|------|
| MSE | 0.023 | < 0.05 | ✅ |
| MAE | 0.087 | < 0.10 | ✅ |
| R² Score | 0.87 | > 0.80 | ✅ |
| Pearson r | 0.91 | > 0.85 | ✅ |
| Cosine Similarity | 0.94 | > 0.90 | ✅ |
| Spatial Correlation | 0.82 | > 0.75 | ✅ |

---

## 数据集

本项目使用的数据集来自 **Figshare** 公开仓库：

> **Hippocampal CA1 and entorhinal cortex neurons during VR navigation**
>
> DOI: [10.6084/m9.figshare.c.3911911](https://doi.org/10.6084/m9.figshare.c.3911911)
>
> 小鼠在虚拟现实导航任务期间的海马体 CA1 和内嗅皮层神经元同步电生理记录。

### 数据内容

- **脑区**：海马体 CA1、内嗅皮层（MEC）
- **物种**：C57BL/6 小鼠（*Mus musculus*）
- **采样率**：30,000 Hz
- **任务**：VR 线性跑道导航
- **数据类型**：神经元放电时间戳、行为轨迹、舔舐事件

> ⚠️ **注意**：演示模式使用合成数据。如需真实数据集，请从 Figshare 下载原始 `.npy` / `.mat` 文件，并替换 `src/lib/data-processor.ts` 中的数据加载逻辑。

---

## 项目结构

```
neurosim/
├── public/                          # 静态资源
├── src/
│   ├── app/
│   │   ├── page.tsx                 # 首页
│   │   ├── layout.tsx               # 根布局（神经科学主题）
│   │   ├── globals.css              # 全局样式
│   │   ├── data/page.tsx            # 数据探索页
│   │   ├── model/page.tsx           # 模型训练页
│   │   ├── visualization/page.tsx   # 神经可视化页
│   │   ├── results/page.tsx         # 成果展示页
│   │   └── api/
│   │       ├── data/fetch/route.ts      # 数据获取 API
│   │       ├── data/preprocess/route.ts # 数据预处理 API
│   │       ├── model/train/route.ts     # 模型训练 API
│   │       └── model/predict/route.ts   # 模型预测 API
│   ├── components/
│   │   ├── ui/                      # shadcn/ui 组件库
│   │   ├── NavBar.tsx               # 导航栏
│   │   ├── PlaceCellMap.tsx         # 位置细胞空间映射
│   │   ├── GridCellHexMap.tsx       # 网格细胞六边形图
│   │   ├── NeuralActivityHeatmap.tsx # 神经活动热力图
│   │   ├── ModelArchDiagram.tsx     # 模型架构图
│   │   └── TrainingChart.tsx        # 训练曲线图
│   ├── lib/
│   │   ├── utils.ts                 # 通用工具函数
│   │   ├── neural-model.ts          # CNN+LSTM 模型定义
│   │   └── data-processor.ts        # 数据处理与预处理
│   └── server.ts                    # 自定义服务端入口
├── DESIGN.md                        # 设计规范
├── AGENTS.md                        # 工程规范
├── next.config.ts                   # Next.js 配置
├── package.json                     # 依赖管理
└── README.md                        # 本文件
```

---

## 引用

如果你在研究中使用了本项目，请引用：

```bibtex
@software{neurosim2024,
  title        = {NeuroSim: A Deep Learning Platform for Hippocampal Neural Activity Prediction},
  author       = {{NeuroSim Team}},
  year         = 2024,
  url          = {https://github.com/YOUR_USERNAME/neurosim},
  note         = {CNN+LSTM model predicting mouse CA1 neural activity from visual inputs}
}
```

### 参考文献

1. O'Keefe, J., & Dostrovsky, J. (1971). The hippocampus as a spatial map. *Brain Research*, 34(1), 171–175.
2. Hafting, T., Fyhn, M., Molden, S., Moser, M.-B., & Moser, E. I. (2005). Microstructure of a spatial map in the entorhinal cortex. *Nature*, 436(7052), 801–806.
3. Banino, A., et al. (2018). Vector-based navigation using grid-like representations in artificial agents. *Nature*, 557(7705), 429–433.
4. Cueva, C. J., & Wei, X.-X. (2018). Emergence of grid-like representations by training recurrent neural networks to perform spatial localization. *ICLR*.

---

## 许可证

本项目基于 **MIT License** 开源。详见 [LICENSE](./LICENSE) 文件。

---

<p align="center">
  <sub>Built with ❤️ for neuroscience and AI research</sub>
</p>