# Creative Animations — p5.js & three.js

使用 **p5.js** 和 **three.js** 制作的交互式动画与可视化演示项目。

## 项目结构

```
├── index.html              # 主页入口
├── vite.config.js          # Vite 构建配置
├── package.json
├── styles/
│   └── main.css            # 全局样式
├── src/
│   ├── p5/
│   │   ├── index.html      # p5.js 演示页
│   │   └── sketches/
│   │       ├── main.js     # Sketch 加载器
│   │       ├── wave.js     # 正弦波叠加动画
│   │       ├── lissajous.js# 利萨如曲线
│   │       ├── particles.js# 粒子系统
│   │       └── fractal.js  # 递归分形树
│   └── three/
│       ├── index.html      # three.js 演示页
│       └── scenes/
│           ├── main.js     # Scene 加载器
│           ├── geometry.js # 3D 几何体变换
│           ├── particles.js# 粒子星空
│           └── torus.js    # 超曲面流动效果
└── public/
    └── assets/             # 静态资源
```

## 快速开始

```bash
# 安装依赖
npm install

# 启动开发服务器（自动打开浏览器）
npm run dev

# 构建生产版本
npm run build
```

## 演示内容

### 🎨 p5.js 动画

| 演示 | 说明 |
|------|------|
| **正弦波叠加** | 多条正弦波以不同频率、振幅叠加，展示波的干涉 |
| **利萨如曲线** | 6 种频率比的利萨如图形，实时旋转相位 |
| **粒子系统** | 400 颗粒子受鼠标引力/斥力影响运动 |
| **递归分形树** | 9 层递归分形树，带风力扰动和落叶效果 |

### 🌐 three.js 动画

| 演示 | 说明 |
|------|------|
| **几何体变换** | 3 个金属质感 3D 几何体在彩色灯光下旋转，支持鼠标拖拽 |
| **粒子星空** | 12,000 颗彩色星粒子构成的宇宙场景，鼠标控制视差 |
| **超曲面流** | Torus Knot 结合顶点扰动模拟熔岩流动效果 |

## 技术栈

- **[p5.js](https://p5js.org/)** v1.11 — 2D 创意编程库
- **[three.js](https://threejs.org/)** v0.172 — WebGL 3D 图形库
- **[Vite](https://vitejs.dev/)** v6 — 极速前端构建工具
