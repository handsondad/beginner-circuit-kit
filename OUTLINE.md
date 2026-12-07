# 电路从零到专家 · 课程总大纲（Master Outline）

> 本文件是全系列唯一权威大纲。改课序、改伏笔前必读；每课正文必须遵守第一节的模板。

---

## 一、课程形式约定（每课固定「厚课」模板）

| 栏目 | 要求 |
|---|---|
| 🎬 开篇效果 | 一张 SVG 头图 + 一段「学完这课你能做什么」的直白说明 |
| 学习目标 | 3–5 条 ✅ 清单，写成可验证的能力，不写「了解」「掌握」 |
| 正文知识 | 先直觉后公式；公式后立刻跟一个带真实数字的算例 |
| 🖼 中插图解 | ≥1 张课内原理/对比 SVG（分压加载、RC 五 τ、运放虚短等），不只头图 |
| 🧪 交互实验 | ≥2 个 `{{widget:name}}`：主概念 + 失败/对比场景；滑块/开关实时计算 |
| ✏️ 随堂测验 | ≥2 个 `{{quiz\|...\|...}}`，分布在不同小节后 |
| 🏆 课后挑战 | 3 条（含 1 条跨课埋雷），写在 `## 课后挑战` |
| ✅ 验收 Checklist | 5–7 条 `- [ ]`，含「拖到端点/触发告警」操作项；进度存本地 |
| 🛠️ 常见坑 | 表格 ≥5 行：现象 / 原因 / 怎么办，含可算数字 |
| 🔜 下一课预告 | 衔接并回收或再埋伏笔 |

**素材约定**：每课 ≥2 个自包含交互组件（`widgets/*.html`）+ ≥2 张矢量插画（头图 + 中插，`assets/lessonNN-*.svg`）。插画用 SVG 手绘，不用位图。

**Widget 交互语言**：同一状态驱动原理图 + 曲线/时序双视图；状态白话提示（neutral / warn / bad）；有重置；极值无 `NaN`；语义色电压青、电流蓝、功率/危险红。

**渲染管线**：`node tools/render.js` → `lessons/*.md` 编译到 `site/*.html`；`node tools/validate.js` 全量校验。

---

## 二、七阶段总览

| 阶段 | 课次 | 主题 |
|---|---|---|
| 一 · 建立电路直觉 | 1–3 | 电压电流回路、欧姆定律、串并联分压 |
| 二 · 无源元件与交流 | 4–7 | 功率热量、电容充放电、电感续流、波形与 RC 滤波 |
| 三 · 半导体与模拟电路 | 8–12 | 二极管 LED、三极管、MOSFET、运放、电源 |
| 四 · 数字与系统 | 13–16 | 逻辑门、ADC/PWM、通信总线、传感器 |
| 五 · 从想法到产品 | 17–19 | 原理图与数据手册、PCB 与调试、保护器件与消抖 |
| 六 · 进阶全景 | 20–25 | 谐振、频谱与测量、时序逻辑、振荡器、差分总线、射频入门 |
| 七 · 专家轨 | 26–31 | 小信号放大、运放稳定性、Boost、EMC、信号完整性、综合设计 |

---

## 三、分课大纲

| # | 标题 | 核心知识点 | 专属组件 | 插画 |
|---|---|---|---|---|
| 1 | 电是什么：电压、电流与闭合回路 | 水流类比、回路、断路与短路、万用表 | `water-circuit` `open-short` | `lesson01-hero` `lesson01-loop` |
| 2 | 欧姆定律：知道两个量就够 | V=IR、伏安特性、额定值、限流电阻 | `ohms-law` `led-ballast` | `lesson02-hero` `lesson02-iv-compare` |
| 3 | 串联、并联与分压 | 等效电阻、分压分流、负载效应、基尔霍夫 | `series-parallel` `divider-loading` | `lesson03-hero` `lesson03-loading` |
| 4 | 功率与能量：算发热也算续航 | P=VI、焦耳热、额定功率、电池 mAh | `power-energy` `power-rating` | `lesson04-hero` `lesson04-heat` |
| 5 | 电容器：充放电与时间常数 | 电场储能、RC 曲线、5τ、去耦 | `rc-charge` `rc-5tau` | `lesson05-hero` `lesson05-tau-energy` |
| 6 | 电感器：电流不能突变 | 磁场储能、感应电压、续流、 Buck 预告 | `inductor` `flyback-clamp` | `lesson06-hero` `lesson06-spike` |
| 7 | 波形、频率与 RC 滤波 | 正弦/方波、有效值、截止频率、波特图 | `rc-filter` `rc-square` | `lesson07-hero` `lesson07-bode` |
| 8 | 二极管与 LED：电流的单向阀 | PN 结、压降、伏安曲线、整流与限流 | `diode-led` `diode-family` | `lesson08-hero` `lesson08-iv` |
| 9 | 三极管：小电流控制大电流 | 截止/放大/饱和、β、偏置、开关驱动 | `bjt` `bjt-qpoint` | `lesson09-hero` `lesson09-regions` |
| 10 | MOSFET：电压控制的开关 | Vgs(th)、Rds(on)、低边/高边、栅极驱动 | `mosfet` `mosfet-loss` | `lesson10-hero` `lesson10-drive` |
| 11 | 运算放大器：两条黄金法则 | 虚短虚断、反相/同相、增益、削顶 | `opamp` `opamp-compare` | `lesson11-hero` `lesson11-virtual-short` |
| 12 | 电源：整流、稳压与开关电源 | 桥式整流、纹波、LDO、Buck 占空比 | `power-supply` `rectifier-ripple` | `lesson12-hero` `lesson12-ldo-buck` |
| 13 | 逻辑门与真值表 | 高低电平、AND/OR/NOT/NAND/XOR、扇出 | `logic-gates` `half-adder` | `lesson13-hero` `lesson13-nand` |
| 14 | ADC、DAC 与 PWM | 采样量化、分辨率、混叠、占空比 | `adc-pwm` `aliasing` | `lesson14-hero` `lesson14-quantize` |
| 15 | UART、I²C 与 SPI 总线 | 帧格式、波特率、寻址、上拉、时序 | `bus-timing` `i2c-pullup` | `lesson15-hero` `lesson15-buses` |
| 16 | 传感器与信号调理 | 灵敏度、电桥、运放调理、滤波与校准 | `sensor-chain` `bridge-error` | `lesson16-hero` `lesson16-bridge` |
| 17 | 读懂原理图与数据手册 | 符号、网络标号、单元电路、规格书 | `schematic-reader` `datasheet-skim` | `lesson17-hero` `lesson17-symbols` |
| 18 | PCB、焊接与系统调试 | 层与过孔、线宽、地平面、调试流程 | `pcb-debug` `trace-return` | `lesson18-hero` `lesson18-stackup` |
| 19 | 保护器件、开关与按键消抖 | 保险丝/PTC、TVS、反接保护、继电器、RC 与软件消抖 | `protection` `debounce-wave` | `lesson19-hero` `lesson19-tvs` |
| 20 | 相量、阻抗与 LC 谐振 | 相量、复数阻抗、f₀、Q 值与 Q 倍电压 | `lc-resonance` `phasor-spin` | `lesson20-hero` `lesson20-q` |
| 21 | 频谱、分贝与测量仪器 | 傅里叶谐波、dB/dBm、示波器带宽、逻辑分析仪 | `spectrum` `scope-bw` | `lesson21-hero` `lesson21-db` |
| 22 | 组合逻辑与时序逻辑 | 加法器、MUX、D 触发器、建立/保持、计数器 | `flipflop` `counter-chain` | `lesson22-hero` `lesson22-setup` |
| 23 | 振荡器与 555 定时器 | 巴克豪森条件、555 无稳态、晶振、VCO/PLL | `timer555` `xtal-vs-555` | `lesson23-hero` `lesson23-astable` |
| 24 | RS-485、CAN 与 USB 差分总线 | 共模抑制、推挽/开漏/差分、终端电阻 | `differential` `cmrr-noise` | `lesson24-hero` `lesson24-term` |
| 25 | 射频与无线基础 | 波长与天线、调制、传输线/VSWR、链路预算 | `rf-link` `modulation-compare` | `lesson25-hero` `lesson25-link` |
| 26 | BJT 小信号放大与静态工作点 | Q 点、gm、电压增益、负载线 | `bjt-amp` `load-line` | `lesson26-hero` `lesson26-qpoint` |
| 27 | 运放反馈与稳定性直觉 | 环路增益、相位裕度、容性负载 | `opamp-stability` `phase-margin` | `lesson27-hero` `lesson27-bode` |
| 28 | Boost / Buck-Boost 与电感选型 | 升压占空比、电感电流纹波、连续/断续 | `boost-converter` `inductor-ripple` | `lesson28-hero` `lesson28-boost` |
| 29 | EMC、共模扼流与布局雷区 | 差模/共模、回流路径、环路面积 | `emc-loop` `cm-choke` | `lesson29-hero` `lesson29-loop` |
| 30 | 信号完整性与传输线入门 | 特征阻抗、反射、端接 | `tl-reflect` `termination` | `lesson30-hero` `lesson30-reflect` |
| 31 | 综合设计：传感器到 MCU 接口 | 调理链、ADC 量程、保护与去耦总复习 | `sensor-mcu` `design-checklist` | `lesson31-hero` `lesson31-chain` |

另有 `assets/cover.svg` 作为课程封面，`assets/favicon.svg` 作为站点图标。

**引用系统**：`data/references.json` 是唯一引用数据源，构建时自动注入每课页尾并生成 `site/references.html`；`references.md` 是校验说明页正文。改引用只改这两处，不改课程正文。

---

## 四、螺旋伏笔 / 回收地图

| 伏笔 | 埋于 | 回收于 | 状态 |
|---|---|---|---|
| LED 为什么必须串电阻 | L2 限流计算 | L8 二极管伏安曲线解释「压降几乎不变」 | 已规划 |
| 电阻越大电流越小，但 LED 亮度为何不线性 | L2 实验 | L8 指数型伏安特性 | 已规划 |
| 导线不是理想的，也会发热 | L1 短路警告 | L4 功率与线径 | 已规划 |
| 电容「隔直通交」的说法从何而来 | L5 充放电 | L7 容抗与 RC 滤波 | 已规划 |
| 电感断电时为什么会产生高压 | L6 续流二极管 | L12 Buck 的开关节点 | 已规划 |
| 交流的有效值为何不是平均值 | L7 波形 | L12 整流与纹波 | 已规划 |
| 小电流控制大电流 | L9 三极管 | L10 MOSFET 与 L12 电源 | 已规划 |
| 运放虚短虚断的成立条件 | L11 黄金法则 | L16 传感器信号调理 | 已规划 |
| LDO 为什么会发烫 | L12 线性稳压 | L12 末尾 Buck 对比 | 本课内回收 |
| 数字只有 0 和 1，怎么表达亮度 | L14 PWM | L14 与 ADC 对照 | 本课内回收 |
| I²C 为什么要加上拉电阻 | L15 开漏输出 | L16 传感器模块接口 | 已规划 |
| 原理图上「不连接」的交叉线 | L17 网络标号 | L18 PCB 布线检查 | 已规划 |
| 去耦电容为什么到处都是 | L5 去耦初见 | L17 单元电路、L18 布局 | 已规划 |
| 续流二极管到底保护谁 | L6 电感断电、L9 继电器驱动 | L19 TVS 与保护器件对照 | 已回收 |
| 电容「隔直通交」的完整数学 | L7 容抗 | L20 复数阻抗与 LC 谐振 | 已回收 |
| −3 dB 为什么是截止点 | L7 波特图 | L21 分贝与功率减半 | 已回收 |
| 数字系统靠什么记住状态 | L13 组合逻辑 | L22 触发器与时序逻辑 | 已回收 |
| 时钟从哪来 | L22 时序逻辑 | L23 振荡器与晶振 | 已回收 |
| 总线为什么要终端电阻 | L15 总线对比 | L24 差分总线与 120 Ω 匹配 | 已回收 |
| 导线什么时候不再是导线 | L18 PCB 走线 | L25 传输线与射频 | 已回收 |

---

## 五、生产流程（每课标准工序）

1. 在本大纲核对课号与伏笔承诺。
2. 写 `lessons/NN-标题.md`，严格遵守第一节模板。
3. 写 `widgets/<slug>.html`：自包含 HTML + CSS + IIFE JS，顶层 `root.dataset.bound = '1'`。
4. 画 `assets/lessonNN-*.svg`：矢量、中文标注、无外部字体或图片依赖。
5. 在 `data/references.json` 中补齐该课的权威来源（至少 2 条，注明支撑哪个结论）。
6. `npm run build` 生成 `site/`，`npm run validate` 全量校验（含引用完整性检查）。
7. 浏览器打开 `site/index.html` 走一遍交互与手机宽度。

> 铁律：只改源文件（`lessons/`、`widgets/`、`assets/`、`tools/`、`data/`），不要直接改 `site/` 下的产物。
