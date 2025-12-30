# My Manim Scenes

项目包含两个示例场景：
- 勾股定理动画：`PythagoreanTheorem`（在 `classes/pythagorean.py`）
- 圆圈示例：`CreateCircle`（在 `main.py`）

## 快速运行

1. 激活虚拟环境（如已配置）：

```bash
source .venv/bin/activate
```

2. 运行勾股定理场景（低清预览）：

```bash
manim -pql classes/pythagorean.py PythagoreanTheorem
```

3. 高清渲染：

```bash
manim -pqh classes/pythagorean.py PythagoreanTheorem
# 或自定义分辨率：
manim -p -r 1920,1080 classes/pythagorean.py PythagoreanTheorem
```

4. 运行圆圈示例：

```bash
manim -pql main.py CreateCircle
```

## 输出位置
- 视频：`media/videos/pythagorean/...`（按分辨率分类，如 `480p15`、`1080p60`）
- 图片封面：`media/images/pythagorean`、`media/images/main`

## 常用参数说明
- `-p`：渲染后自动打开预览
- `-ql`/`-qm`/`-qh`：低/中/高质量预设
- `-r WIDTH,HEIGHT`：自定义分辨率（如 `-r 1920,1080`）

若本机尚未安装 Manim 社区版或 LaTeX/TeX，按官方文档先完成安装与配置。
