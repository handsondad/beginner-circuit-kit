# AGENTS.md — AI Agent 协作与扩展指南

> 面向在本仓库工作的 AI 助手。人类读者请阅读 `README.md`。

---

## 1. 仓库架构与单一数据源

本仓库是一套**零运行时依赖、支持 `file://` 双击离线浏览**的交互式电路教程。

```text
OUTLINE.md              课程总纲 + 跨课伏笔表
lessons/NN-标题.md       课程 Markdown 源文件（通过 {{widget:name}} 引用交互组件）
widgets/<name>.html      自包含 HTML + CSS + SVG + IIFE JS 交互实验组件
assets/*.svg             手绘矢量原理图、波形图与封面（不用位图）
tools/render.js          静态构建器：lessons + widgets + assets → site/
tools/validate.js        全量校验器
site/                    构建产物（严禁直接手改）
```

**铁律**：任何内容、样式、组件或插画修改，必须改源文件，随后执行 `npm test` 重新生成并验证 `site/`。

---

## 2. 全局硬约束

### 2.1 课程结构
1. 不改动第 1–25 课的文件编号与跨课伏笔承诺（`OUTLINE.md` 第四节）。
2. 新课从 `lessons/26-<主题>.md` 起递增命名，同步更新 `OUTLINE.md`、`README.md` 与 `tools/render.js` 的 `STAGES`。
3. 每课「厚课」标配：≥2 个交互组件、≥2 张 SVG（头图+中插）、≥2 组随堂测验、`## 课后挑战` 3 条、5–7 条验收清单、常见坑 ≥5 行。

### 2.2 内容准确
- 公式、单位和器件参数必须真实。典型值举例：上拉 4.7 kΩ、去耦 100 nF、LED 限流 220 Ω、LED 压降约 2 V、LDO 压差 0.2–1 V。
- 先直觉后公式；每个公式后跟一个带真实数字的算例。
- 涉及市电、锂电池、大电流、电容储能时用表格明确风险，不写含糊的安全提示。
- 术语首次出现用 `**加粗**`，之后保持同一叫法。中文与英文/数字之间加空格：`4.7 kΩ`、`100 nF`、`3.3 V`。

### 2.3 交互组件
- 一个组件只讲一件事；数值由公式实时计算，不能写死。
- 顶层 IIFE 必须有 `root.dataset.bound = '1'` 幂等保护；`getElementById` 的 id 必须在组件 HTML 中存在。
- 所有滑块拖到端点、所有开关拨到任意位置，都不能出现 `NaN`、`undefined` 或图形飞出画面。
- 必须能在 `file://` 下运行：禁止外部 CDN、远程字体、远程图片和 ES module import。

### 2.4 插画
- 所有插画用 SVG 手写，标注用 `<text>`，不引用外部字体或位图。
- 电路符号要符合 IEC/国标习惯；导线交叉、节点圆点、极性和标注位置必须正确。

---

## 3. 标准构建与验收流水线

完成任何修改后，在仓库根目录执行并确保零报错：

```bash
npm test        # 等价于 node tools/render.js && node tools/validate.js
```

然后在浏览器打开 `site/index.html`，桌面与手机宽度各走查一遍：交互是否可拖、测验是否判分、勾选是否保存、有没有横向溢出。
