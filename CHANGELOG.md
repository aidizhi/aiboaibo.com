# 变更记录 · Changelog

本文件记录 CSS3 Art Studio 自 v1.0.0 起的所有版本变更，侧重于 CSS3 动画关键帧库与工具类库的演进。

格式参考 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)，遵循 [语义化版本](https://semver.org/lang/zh-CN/)。

---

## [v2.0.0] - 2026-07-09

### 重磅更新

本版本是一次里程碑式大版本升级，重新构建了整个 CSS3 动画与工具类体系，使其更接近现代原子化 CSS 框架的体验。

### 新增

- **新增 `styles/animations.css` 动画关键帧库**，包含 10 个开箱即用的动画关键帧：
  - `fadeIn` / `fadeOut` 淡入淡出
  - `slideUp` / `slideDown` 上下滑入
  - `zoomIn` 缩放进入
  - `bounce` 弹跳
  - `rotate` 旋转
  - `pulse` 脉冲
  - `shake` 抖动
  - `flip` 3D 翻转
- **新增动画工具类**：`.animate-*` 前缀类名，配合时长（`.animate-duration-*`）、延迟（`.animate-delay-*`）、重复次数（`.animate-infinite`）与缓动函数（`.animate-ease-*`）工具类自由组合。
- **新增 `styles/utilities.css` 工具类库**，Tailwind 风格，覆盖：
  - Flex 弹性布局（`flex` / `justify-*` / `items-*` / `flex-wrap` 等）
  - Grid 网格布局（`grid-cols-*` / `col-span-*`）
  - 间距（`gap-*` / `m-*` / `p-*` / `mx-auto`）
  - 圆角（`rounded-*`）
  - 阴影（`shadow-*`）
  - 文字大小与字重（`text-*` / `font-*`）
  - 颜色（`text-*` / `bg-*`）
- **新增响应式断点工具类**：`sm:` / `md:` / `lg:` 前缀，移动优先。
- **新增 `lib/css-vars.js`**：CSS 自定义属性管理器，提供 `setVar` / `getVar` / `observeVar` / `toggleTheme` / `animateVar` 方法，支持在 JS 中动画化 CSS 变量与明暗主题切换。
- **新增无障碍支持**：所有动画默认尊重 `prefers-reduced-motion`，关爱晕动症用户。

### 变更

- **协议变更**：开源协议由 MIT 更换为 **BSD 3-Clause "New" or "Revised" License**。
- 设计令牌统一收口至 CSS 自定义属性，颜色与间距全部令牌化，便于主题切换。
- 重构动画命名规范，统一采用 `@keyframes` + `.animate-*` 类的双轨设计。

### 移除

- 移除旧的散装动画样式，统一收敛至 `styles/animations.css`。

---

## [v1.5.0] - 2026-05-20

### 新增

- 为 `pulse` 动画增加透明度呼吸效果，使脉冲更柔和自然。
- 工具类新增 `shadow-primary` / `shadow-secondary` 主题色阴影，呼应品牌色。

### 变更

- 优化 `bounce` 关键帧的缓动曲线，弹跳更具物理真实感。
- 调整 `rotate` 默认时长为 1s，避免旋转过快眩晕。

### 修复

- 修复 `slideUp` 在 Safari 下偶发闪烁的问题（补充 `animation-fill-mode: both`）。

---

## [v1.4.0] - 2026-04-08

### 新增

- 新增网格布局工具类 `grid-cols-6` / `grid-cols-12`，支持更精细的栅格。
- 新增 `col-start-*` / `col-end-*` 列起止工具类，便于复杂排版。

### 变更

- 间距工具类统一基于 4px 基准刻度（`--space-*`），数值更规整。
- 圆角工具类补充 `rounded-2xl` / `rounded-3xl`，满足大圆角设计需求。

---

## [v1.3.0] - 2026-02-26

### 新增

- 新增动画时长 / 延迟 / 重复次数工具类，无需手写 `style` 即可微调动效。
- 新增缓动函数工具类 `.animate-ease-bounce`（带回弹的弹性缓动）。

### 修复

- 修复 `shake` 抖动动画在循环播放时首尾不衔接导致的跳变。

---

## [v1.2.0] - 2026-01-15

### 新增

- 新增 `flip` 3D 翻转动画，配合 `perspective` 与 `backface-visibility` 实现立体翻转卡片。
- 工具类新增 `flex-grow` / `flex-shrink` 及其 `-0` 变体，弹性伸缩更灵活。

### 变更

- 文字大小工具类统一附带 `line-height`，避免行高塌陷。

---

## [v1.1.0] - 2025-12-03

### 新增

- 工具类首次引入 Tailwind 风格命名（`flex` / `items-center` / `gap-4` 等）。
- 新增语义色令牌：`--success` / `--warning` / `--error` / `--info`。

### 变更

- 阴影工具类改用 `rgb()` 函数 + 透明度，替代固定 rgba 值，过渡更平滑。

---

## [v1.0.0] - 2025-10-20

### 首次发布

- 项目首次正式发布，确立纯 CSS3 动画 + 工具类的技术方向。
- 初始包含 6 个基础动画关键帧：`fadeIn` / `fadeOut` / `slideUp` / `zoomIn` / `rotate` / `pulse`。
- 初始工具类覆盖 Flex 布局、基础间距、圆角与文字大小。
- 采用 MIT 协议开源。
