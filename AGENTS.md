# NeuroSim — 海马体神经活动预测平台

基于深度学习的生物机制与神经科学模拟网页应用，使用 CNN+LSTM 模型预测小鼠海马体 CA1 区域神经活动。

### 版本技术栈

- **Framework**: Next.js 16 (App Router)
- **Core**: React 19
- **Language**: TypeScript 5
- **UI 组件**: shadcn/ui (基于 Radix UI)
- **Styling**: Tailwind CSS 4
- **ML**: TensorFlow.js 4.x
- **Visualization**: D3.js, Canvas API
- **Design**: 深色神经科学主题 (DESIGN.md)

## 目录结构

```
├── public/                 # 静态资源
├── scripts/                # 构建与启动脚本
├── src/
│   ├── app/
│   │   ├── page.tsx            # 首页
│   │   ├── layout.tsx          # 根布局
│   │   ├── globals.css         # 全局样式 (神经科学主题)
│   │   ├── data/page.tsx       # 数据探索页
│   │   ├── model/page.tsx      # 模型训练页
│   │   ├── visualization/page.tsx # 神经可视化页
│   │   ├── results/page.tsx    # 成果展示页
│   │   └── api/
│   │       ├── data/fetch/     # 数据获取 API
│   │       ├── data/preprocess/ # 数据预处理 API
│   │       ├── model/train/    # 模型训练 API
│   │       └── model/predict/  # 模型预测 API
│   ├── components/
│   │   ├── ui/                 # Shadcn UI 组件库
│   │   ├── NavBar.tsx          # 导航栏
│   │   ├── PlaceCellMap.tsx    # 位置细胞空间映射
│   │   ├── GridCellHexMap.tsx  # 网格细胞六边形图
│   │   ├── NeuralActivityHeatmap.tsx # 神经活动热力图
│   │   ├── ModelArchDiagram.tsx # 模型架构图
│   │   └── TrainingChart.tsx   # 训练曲线图
│   ├── lib/
│   │   ├── utils.ts            # 通用工具函数
│   │   ├── neural-model.ts     # CNN+LSTM 模型定义
│   │   └── data-processor.ts   # 数据处理与预处理
│   └── server.ts               # 自定义服务端入口
├── DESIGN.md                # 设计规范
├── next.config.ts           # Next.js 配置
└── package.json             # 项目依赖管理
```

## 关键设计决策

- **Canvas 渲染**: 所有科学可视化使用 Canvas API 直接绘制，避免 DOM 性能瓶颈
- **客户端渲染**: 模型训练和可视化组件使用 'use client'，在浏览器端运行
- **合成数据**: 演示模式使用合成数据模拟真实神经科学数据集
- **Figshare 集成**: 预留 Figshare API 接口用于获取真实数据集

## 包管理规范

**仅允许使用 pnpm** 作为包管理器，**严禁使用 npm 或 yarn**。
**常用命令**：
- 安装依赖：`pnpm add <package>`
- 安装开发依赖：`pnpm add -D <package>`
- 安装所有依赖：`pnpm install`
- 移除依赖：`pnpm remove <package>`

## 开发规范

### 编码规范

- 默认按 TypeScript `strict` 心智写代码；优先复用当前作用域已声明的变量、函数、类型和导入，禁止引用未声明标识符或拼错变量名。
- 禁止隐式 `any` 和 `as any`；函数参数、返回值、解构项、事件对象、`catch` 错误在使用前应有明确类型或先完成类型收窄，并清理未使用的变量和导入。

### next.config 配置规范

- 配置的路径不要写死绝对路径，必须使用 path.resolve(__dirname, ...)、import.meta.dirname 或 process.cwd() 动态拼接。

### Hydration 问题防范

1. 严禁在 JSX 渲染逻辑中直接使用 typeof window、Date.now()、Math.random() 等动态数据。**必须使用 'use client' 并配合 useEffect + useState 确保动态内容仅在客户端挂载后渲染**；同时严禁非法 HTML 嵌套（如 <p> 嵌套 <div>）。
2. **禁止使用 head 标签**，优先使用 metadata，详见文档：https://nextjs.org/docs/app/api-reference/functions/generate-metadata
   1. 三方 CSS、字体等资源可在 `globals.css` 中顶部通过 `@import` 引入或使用 next/font
   2. preload, preconnect, dns-prefetch 通过 ReactDOM 的 preload、preconnect、dns-prefetch 方法引入
   3. json-ld 可阅读 https://nextjs.org/docs/app/guides/json-ld

## UI 设计与组件规范 (UI & Styling Standards)

- 模板默认预装核心组件库 `shadcn/ui`，位于`src/components/ui/`目录下
- Next.js 项目**必须默认**采用 shadcn/ui 组件、风格和规范，**除非用户指定用其他的组件和规范。**
