---
title: TCP 标定原理与 FiberArt 操作说明
description: 介绍固定尖点法（Pivot Calibration）工具中心点标定原理、采样姿态要求及 FiberArt 中的具体操作步骤。
template: splash
date: 2026-12-30T15:51:13
categories:
  - FiberArt
tags:
  - TCP 标定
  - 标定原理
  - 操作指南
---

<a class="fa-article-back" href="/blog/">← 返回技术分享</a>

本文介绍工具中心点（TCP）标定的基本原理及在 FiberArt 中的操作步骤。

## 一、标定原理

### 1.1 基本概念

机器人末端法兰盘中心是机器人控制系统已知的基准位置。安装工具后，实际作业位置（**工具中心点，TCP**）相对于法兰中心存在固定的位置偏移。**TCP 标定**即确定 TCP 在**法兰坐标系**下的三维平移坐标 `(X, Y, Z)`。

<figure>
  <img src="/blog/posts/attachments/tcp-calibration-offset.svg" alt="法兰坐标系与 TCP 位置偏移示意图" />
  <figcaption>图 1　法兰坐标系与 TCP 位置偏移示意图</figcaption>
</figure>

### 1.2 固定尖点法（Pivot Calibration）

FiberArt 采用**固定尖点法**进行标定。在工作空间中设置一个位置固定的参考尖点，使工具 TCP 始终对准该点，并以多个不同姿态接近尖点，分别记录机器人**法兰位姿**。

由于每次采集时 TCP 都重合于同一空间固定点，所有姿态的法兰中心均位于以该尖点为球心的球面上。每次测量满足以下几何关系：

$$
R_i \cdot p_{\text{tcp}} + t_i = p_{\text{pivot}}
$$

其中：

- $R_i$、$t_i$ 为第 $i$ 组法兰位姿的旋转矩阵与位置向量；
- $p_{\text{tcp}}$ 为待求的 TCP 偏移（法兰坐标系）；
- $p_{\text{pivot}}$ 为固定尖点在世界坐标系中的位置。

当采集至少 **3 组**且各姿态间存在足够旋转变化时，软件通过最小二乘方法同时求解 $p_{\text{tcp}}$ 与 $p_{\text{pivot}}$。

<figure>
  <img src="/blog/posts/attachments/tcp-calibration-pivot.svg" alt="固定尖点法标定原理示意图" />
  <figcaption>图 2　固定尖点法（Pivot）原理示意图</figcaption>
</figure>

### 1.3 姿态采集要求

<figure>
  <img src="/blog/posts/attachments/tcp-calibration-poses.svg" alt="有效采样与无效采样姿态分布对比" />
  <figcaption>图 3　采样姿态分布对比</figcaption>
</figure>

:::caution[方法限制]
固定尖点法仅能求解 TCP 的**位置偏移 (X, Y, Z)**，无法确定工具坐标系的**旋转姿态**。标定结果中的旋转部分固定为单位旋转（四元数 `[0, 0, 0, 1]`）。
:::

## 二、FiberArt 软件操作步骤

<figure>
  <img src="/blog/posts/attachments/tcp-calibration-ui.svg" alt="FiberArt TCP 标定面板与弹窗编辑器示意图" />
  <figcaption>图 4　FiberArt TCP 标定面板界面示意图（点击「添加 / 编辑」或双击表格行弹出位姿编辑器）</figcaption>
</figure>

### 步骤 1：打开 TCP 标定面板

在顶部菜单栏依次点击 **功能 → 标定 → TCP 标定**（英文：**Functions → Calibration → TCP Calibration**）。右侧停靠栏会打开标定面板，顶部 **机器人：** 选择框会自动选中当前选中节点或默认仿真组关联的机器人（已自动过滤导轨与变位机节点）。

### 步骤 2：采集法兰位姿（推荐直接从机器人读取）

在工作台固定一个稳固的参考尖点，使工具 TCP 始终对准该点，切换至少 **3 个**（建议 **4～6 个**）明显不同的姿态角度。每到达一个姿态，可采用以下任一方式录入位姿：

- **方式一：从关联机器人一键读取（推荐）**
  将仿真机器人姿态调整至与现场一致（可手动在机器人/仿真组属性面板中输入关节角并借助 3D 视图核对姿态，或通过同步插件保持一致），点击 **读取法兰位姿**。软件直接读取 `robot->GetFlangePose()`——该位姿为**世界坐标系**下的纯法兰位姿，**不受已挂载工具的旧 TCP 偏移干扰**，且自动包含导轨 / 外部轴位移。
- **方式二：手动添加 / 编辑**
  点击表格工具栏的 **添加**、**编辑** 或 **双击任意行**，在弹出的位姿编辑器中选择与机器人控制器一致的格式（见下表）并输入数值。编辑器已隐藏无关的参考坐标系行，确保所有位姿保持同一参考系。
- **方式三：粘贴 JSON 位姿**
  点击 **粘贴**（或在表格内按 `Ctrl+V`），支持导入单条 `[x, y, z, i, j, k, w]`、多行或 JSON 数组（位置单位为**米**）。选中表格行后也可使用 `Ctrl+C` 复制为 7 元素 JSON，或按 `Delete` 删除。

表格以紧凑只读形式显示当前位姿，列标题与数值跟随 `GUI/DefaultPoseFormat` 及底部状态栏的全局长度/角度单位自动换算（内部无损保存为 `Eigen::Isometry3d`）。超出 6～7 行时自动滚动。

| 机器人控制器 / 数据格式 | 编辑器「格式:」选项 | 姿态输入项 |
| --- | --- | --- |
| KUKA | 库卡 ABC（`KukaABC`） | A / B / C |
| Kawasaki | 川崎 OAT（`KawasakiOAT`） | O / A / T |
| Mitsubishi | 三菱 ABC（`MitsubishiABC`） | A / B / C |
| FANUC | 发那科 WPR（`FanucWPR`） | W / P / R |
| UR | UR 轴角（`URAngleAxis`） | OX / OY / OZ |
| 四元数 | 四元数（`Quaternion`） | I / J / K / W |
| 通用欧拉角 | Euler-XYZ（内旋）等 12 种内/外旋欧拉角 | RX / RY / RZ |

:::note[导轨场景提示]
若机器人安装在导轨等外部轴上，且标定期间移动了导轨，请确保读取时**采用世界坐标系**（**读取法兰位姿** 默认即为世界坐标），以将底座位移一并纳入求解。
:::

### 步骤 3：计算并获取结果

核对表格中的各组位姿后，点击 **计算 TCP**。求解成功后：

- 面板底部只读文本框 **结果：** 会显示法兰坐标系中的 TCP 平移坐标 `X / Y / Z`（单位：**米**，保留 6 位小数）以及尖点拟合误差 `误差：RMS ... mm，最大 ... mm`，支持鼠标框选复制。
- 结果同时以 7 元素 JSON 数组 `[x, y, z, 0, 0, 0, 1]` 自动复制到剪贴板，可直接粘贴到工具节点的位姿控件中。

:::note[如何理解 RMS 误差与最大误差？]
- **RMS（Root Mean Square，均方根误差）**：衡量整体平均偏差。对于 TCP 标定，先用求出的 $p_{\text{tcp}}$ 将各组法兰位姿映射回空间尖点 $p_{\text{pivot}, i} = R_i p_{\text{tcp}} + t_i$，再计算每个尖点到平均尖点 $\bar{p}_{\text{pivot}}$ 的距离 $e_i$，则 $\text{RMS} = \sqrt{\frac{1}{N}\sum_{i=1}^{N} e_i^2}$。RMS 越小，说明各组姿态重合得越紧、整体标定质量越高。
- **最大（Max）误差**：所有采样组中最大的单个 $e_i$。若 **Max 远大于 RMS**，说明很可能某一组位姿对准有误或数据抄错，可逐行核查或剔除异常行后重新计算。
:::

### 步骤 4：结果验证

先用实测尺寸核对 `(X, Y, Z)` 量级是否合理；将 TCP 应用至机器人或仿真环境后，使工具尖端贴近固定参考点并绕 TCP 旋转姿态，观察尖端位置是否保持稳定。

## 三、常见错误提示与处理

| 提示信息 | 原因与处理方法 |
| --- | --- |
| `at least three flange poses are required` | 表格中的位姿少于 3 组。补齐至少 3 组不同的法兰位姿。 |
| `flange poses do not provide enough rotational variation` | 各组姿态角度变化不足或存在重复位姿。重新采集具有明显多方向倾斜变化的法兰位姿。 |
| `Clipboard does not contain a valid seven-element pose` | 剪贴板内容不符合 `[x, y, z, i, j, k, w]` JSON 数组格式。检查剪贴板内容或改为双击行手动编辑。 |
| 计算结果与实际尺寸相差 1000 倍或偏差明显 | 检查手动录入时的单位后缀（如 `m` 与 `mm` 混淆）、姿态格式是否与控制器匹配、以及导轨移动时是否使用了同一固定参考系。 |

标定系列相关文章：[变位机标定](/blog/posts/fiberart-positioner-axis-calibration/) · [工件位姿标定](/blog/posts/fiberart-workpiece-calibration/) · [位姿与标定进阶文档](/advanced/pose_calibration/)
