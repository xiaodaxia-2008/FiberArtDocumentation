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

![法兰坐标系与 TCP 位置偏移示意图](/blog/posts/attachments/tcp-calibration-offset.svg)

*图 1　法兰坐标系与 TCP 位置偏移示意图*

### 1.2 固定尖点法（Pivot Calibration）

FiberArt 采用**固定尖点法**进行标定。在工作空间中设置一个位置固定的参考尖点，使工具 TCP 始终对准该点，并以多个不同姿态接近尖点，分别记录机器人**法兰位姿**。

由于每次采集时 TCP 都重合于同一空间固定点，所有姿态的法兰中心均位于以该尖点为球心的球面上。每次测量满足以下几何关系：

$$
R_i \cdot p_{\text{tcp}} + t_i = p_{\text{pivot}}
$$

其中：

- $R_i$、$t_i$ 为第 $i$ 组法兰位姿的旋转矩阵与位置向量；
- $p_{\text{tcp}}$ 为待求的 TCP 偏移（法兰坐标系）；
- $p_{\text{pivot}}$ 为固定尖点在世界 / 基坐标系中的位置。

当采集至少 **3 组**且各姿态间存在足够旋转变化时，软件通过最小二乘方法同时求解 $p_{\text{tcp}}$ 与 $p_{\text{pivot}}$。

![固定尖点法标定原理示意图](/blog/posts/attachments/tcp-calibration-pivot.svg)

*图 2　固定尖点法（Pivot）原理示意图*

### 1.3 姿态采集要求

![有效采样与无效采样姿态分布对比](/blog/posts/attachments/tcp-calibration-poses.svg)

*图 3　采样姿态分布对比*

:::caution[方法限制]
固定尖点法仅能求解 TCP 的**位置偏移 (X, Y, Z)**，无法确定工具坐标系的**旋转姿态**。标定结果中的旋转部分固定为单位旋转（四元数 `[0, 0, 0, 1]`）。
:::

## 二、FiberArt 软件操作步骤

![FiberArt TCP 标定面板界面示意图](/blog/posts/attachments/tcp-calibration-ui.svg)

*图 4　FiberArt TCP 标定面板界面示意图（实际界面中位置与姿态输入框为单列竖排）*

### 步骤 1：打开 TCP 标定面板

在顶部菜单栏依次点击 **功能 → 标定 → TCP 标定**（英文：**Functions → Calibration → TCP Calibration**）。右侧停靠栏会打开标定面板，并默认提供 **法兰位姿 1** 至 **法兰位姿 3** 三组输入框。

### 步骤 2：采集机器人法兰位姿

1. 在工作台固定一个稳固的参考尖点，低速控制机器人使工具 TCP 对准该点。
2. 在示教器中读取并记录**不含旧 TCP 偏移的法兰位姿**（参考系为机器人基坐标系）。
3. 保持工具尖端始终对准同一点，切换至明显不同的姿态角度，重复采集。至少需要 **3 组**位姿，建议采集 **4～6 组**以降低测量误差。

点击面板顶部的 **添加位姿** 可增加输入组；点击 **清除** 会清空所有数据并重置为 3 组空白输入。

### 步骤 3：录入位姿数据

每组位姿支持以下两种录入方式：

- **手动输入**：在 **格式:** 下拉框中选择与机器人控制器一致的姿态表示方式（见下表），**参考坐标系：** 保持默认的 **世界**，再按输入框后缀显示的长度和角度单位填入数值。单位跟随软件底部状态栏的全局单位设置自动换算。
- **粘贴导入**：若剪贴板包含 7 元素 JSON 数组 `[x, y, z, i, j, k, w]`（位置单位为**米**，四元数为 `[qx, qy, qz, qw]`），可直接点击该组的 **粘贴** 按钮导入。

| 机器人控制器 / 数据格式 | 下拉框选项 | 姿态输入项 |
| --- | --- | --- |
| KUKA | 库卡 ABC（`KukaABC`） | A / B / C |
| Kawasaki | 川崎 OAT（`KawasakiOAT`） | O / A / T |
| Mitsubishi | 三菱 ABC（`MitsubishiABC`） | A / B / C |
| FANUC | 发那科 WPR（`FanucWPR`） | W / P / R |
| UR | UR 轴角（`URAngleAxis`） | OX / OY / OZ |
| 四元数 | 四元数（`Quaternion`） | I / J / K / W |
| 通用欧拉角 | Euler-XYZ（内旋）等 12 种内/外旋欧拉角 | RX / RY / RZ |

### 步骤 4：计算并获取结果

核对各组数据无误后，点击 **计算 TCP**。求解成功后，软件会弹出结果对话框：

- 对话框显示法兰坐标系中的 TCP 平移坐标 `X / Y / Z`，单位固定为**米（m）**，保留 6 位小数（`1 m = 1000 mm`）。
- 结果同时以 7 元素 JSON 数组 `[x, y, z, 0, 0, 0, 1]` 自动复制到剪贴板，可通过其他位姿控件的 **粘贴** 按钮直接引用，或换算单位后填入工具参数。

### 步骤 5：结果验证

先用实测尺寸核对 `(X, Y, Z)` 量级是否合理；将 TCP 应用至机器人或仿真环境后，使工具尖端贴近固定参考点并绕 TCP 旋转姿态，观察尖端位置是否保持稳定。

## 三、常见错误提示与处理

| 提示信息 | 原因与处理方法 |
| --- | --- |
| `at least three flange poses are required` | 采样组数少于 3 组。点击 **添加位姿** 补齐至少 3 组。 |
| `flange poses do not provide enough rotational variation` | 各组姿态角度变化不足或存在重复位姿。重新采集具有明显多方向倾斜变化的法兰位姿。 |
| `Clipboard does not contain a valid seven-element pose` | 剪贴板内容不符合 `[x, y, z, i, j, k, w]` JSON 数组格式。检查剪贴板内容或改为手动输入。 |
| 计算结果与实际尺寸相差 1000 倍或偏差明显 | 检查输入值是否与输入框单位后缀一致（如 `m` 与 `mm` 混淆）、姿态格式是否与控制器匹配、以及读数时是否已取消旧 TCP 偏移。 |

相关功能说明亦可参考进阶文档：[位姿与标定](/advanced/pose_calibration/)。
