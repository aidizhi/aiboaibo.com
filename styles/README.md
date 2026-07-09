# styles 目录说明

本目录存放 CSS3 Art Studio 项目的核心样式资源，包含动画关键帧库与工具类库两个独立模块。两者均为纯 CSS3 实现，零 JavaScript 依赖，可单独引入也可组合使用。

## 目录结构

```
styles/
├── animations.css   # CSS3 动画关键帧库（10 个动画 + 工具类）
├── utilities.css     # Tailwind 风格工具类库（布局/间距/颜色等）
└── README.md         # 本说明文件
```

## animations.css · 动画关键帧库

提供 10 个开箱即用的 CSS3 动画，每个动画都包含一对 `@keyframes` 定义与 `.animate-*` 工具类。

### 动画清单

| 类名 | 动画 | 说明 |
|------|------|------|
| `.animate-fadeIn` | fadeIn | 淡入显示 |
| `.animate-fadeOut` | fadeOut | 淡出消失 |
| `.animate-slideUp` | slideUp | 自下方向上滑入 |
| `.animate-slideDown` | slideDown | 自上方向下滑入 |
| `.animate-zoomIn` | zoomIn | 缩放进入 |
| `.animate-bounce` | bounce | 弹跳 |
| `.animate-rotate` | rotate | 旋转一周 |
| `.animate-pulse` | pulse | 脉冲呼吸 |
| `.animate-shake` | shake | 左右抖动 |
| `.animate-flip` | flip | 3D 翻转 |

### 辅助工具类

可与任意 `.animate-*` 类组合，微调动效：

- **时长**：`.animate-duration-300` / `.animate-duration-500` / `.animate-duration-1000`
- **延迟**：`.animate-delay-100` / `.animate-delay-500`
- **重复**：`.animate-once` / `.animate-twice` / `.animate-infinite`
- **缓动**：`.animate-ease-linear` / `.animate-ease-in` / `.animate-ease-out` / `.animate-ease-bounce`

### 用法示例

```html
<link rel="stylesheet" href="styles/animations.css">

<!-- 淡入显示 -->
<div class="animate-fadeIn">我会淡入</div>

<!-- 500ms 缩放进入，无限脉冲 -->
<div class="animate-zoomIn animate-duration-500">
  <span class="animate-pulse">我一直在呼吸</span>
</div>

<!-- 1s 后开始抖动 -->
<button class="animate-shake animate-delay-1000">点击有反馈</button>
```

### 无障碍

所有动画默认尊重 `prefers-reduced-motion`：当用户在系统设置中开启「减少动态效果」时，动画会被自动禁用，避免引发眩晕不适。

---

## utilities.css · 工具类库

一套 Tailwind 风格的原子化 CSS 工具类，可像搭积木一样自由组合，快速构建现代界面。

### 模块一览

| 模块 | 示例类名 | 说明 |
|------|----------|------|
| Flex 布局 | `flex` / `items-center` / `justify-between` / `flex-wrap` | 弹性布局全套 |
| Grid 布局 | `grid` / `grid-cols-3` / `col-span-2` | 网格布局 |
| 间距 | `gap-4` / `m-4` / `p-6` / `mx-auto` | 基于 4px 基准刻度 |
| 圆角 | `rounded` / `rounded-lg` / `rounded-full` | 多档圆角 |
| 阴影 | `shadow` / `shadow-md` / `shadow-primary` | 含主题色阴影 |
| 文字大小 | `text-sm` / `text-lg` / `text-2xl` | 附带行高 |
| 颜色 | `text-primary` / `bg-surface` / `text-muted` | 引用主题令牌 |

### 用法示例

```html
<link rel="stylesheet" href="styles/utilities.css">

<!-- 居中的弹性容器 -->
<div class="flex items-center justify-center gap-4 p-6 bg-surface rounded-lg">
  <button class="bg-primary text-white px-4 py-2 rounded-md shadow-md text-base">
    主要按钮
  </button>
  <span class="text-muted text-sm">次要说明文字</span>
</div>

<!-- 响应式网格：手机 1 列、平板 2 列、桌面 3 列 -->
<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
  <div class="p-4 rounded-xl shadow">卡片一</div>
  <div class="p-4 rounded-xl shadow">卡片二</div>
  <div class="p-4 rounded-xl shadow">卡片三</div>
</div>
```

### 响应式断点

采用移动优先策略，断点前缀如下：

- `sm:` — 640px 及以上（平板竖屏）
- `md:` — 768px 及以上（平板横屏）
- `lg:` — 1024px 及以上（桌面端）

---

## 主题切换

两个文件均依赖 CSS 自定义属性（`--primary` / `--secondary` / `--bg` 等）作为设计令牌。如需实现明暗主题切换，可在根元素切换 `data-theme` 属性，并在 CSS 中用 `[data-theme="dark"]` 覆盖对应令牌，或配合 `lib/css-vars.js` 在 JavaScript 中动态过渡。
