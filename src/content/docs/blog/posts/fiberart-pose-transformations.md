---
title: 空间位姿的变换：4×4 齐次矩阵、左乘与右乘
description: 介绍三维空间 4×4 齐次变换矩阵的构造与求逆、坐标系链式变换、左乘（参考系）与右乘（自身系）的几何含义及工业机器人应用。
template: splash
date: 2026-12-31T16:55:00
categories:
  - FiberArt
tags:
  - 位姿变换
  - 齐次矩阵
  - 左乘右乘
---

<a class="fa-article-back" href="/blog/">← 返回技术分享</a>

本文是 [空间位姿的表示方法与格式转换](/blog/posts/fiberart-pose-representations/) 的续篇，介绍如何用 $4 \times 4$ 齐次变换矩阵统一描述空间位姿变换，重点厘清**左乘与右乘**的区别以及多坐标系链式变换。

## 一、为什么使用 4×4 齐次变换矩阵

在上一篇中，刚体位姿由旋转矩阵 $R$ 和平移向量 $t$ 组成。把一个三维点 $p$ 从局部坐标系变换到参考坐标系，需要同时做乘法和加法：

$$
p' = R \cdot p + t
$$

如果连续经过两级变换 $(R_1, t_1)$ 和 $(R_2, t_2)$，公式就会嵌套展开：

$$
p'' = R_2(R_1 p + t_1) + t_2 = (R_2 R_1)p + (R_2 t_1 + t_2)
$$

当机器人经过基座、多节连杆、法兰、工具再到工件时，这种嵌套既难写又难管理。通过在三维点末尾补一个 `1` 构成**齐次坐标** $\tilde{p} = [x, y, z, 1]^T$，并将 $R$ 与 $t$ 拼合为 **$4 \times 4$ 齐次变换矩阵**：

$$
T = \begin{bmatrix} R & t \\ \mathbf{0}^T & 1 \end{bmatrix} =
\begin{bmatrix}
r_{11} & r_{12} & r_{13} & t_x \\
r_{21} & r_{22} & r_{23} & t_y \\
r_{31} & r_{32} & r_{33} & t_z \\
0 & 0 & 0 & 1
\end{bmatrix}
$$

旋转与平移就统一成了**一次矩阵乘法**：

$$
\tilde{p}' = T \cdot \tilde{p}, \qquad T_{\text{total}} = T_2 \cdot T_1
$$

<figure>
  <img src="/blog/posts/attachments/pose-transform-homogeneous.svg" alt="4x4 齐次变换矩阵的分块结构示意图" />
  <figcaption>图 1　4×4 齐次变换矩阵的分块结构与齐次坐标补位规则</figcaption>
</figure>

:::note[点与方向向量的区别]
- **空间点**末尾补 `1`：$[x, y, z, 1]^T$，同时受旋转 $R$ 与平移 $t$ 影响。
- **方向向量 / 法向量**末尾补 `0`：$[n_x, n_y, n_z, 0]^T$，与最后一列 $t$ 相乘得 0，仅受旋转 $R$ 影响而不受平移影响。
:::

## 二、矩阵的两种视角、链式法则与求逆

### 2.1 同一矩阵的两种等价理解

记 $T_{AB}$ 为从 `{A}` 到 `{B}` 的齐次变换矩阵，工程中有两种完全等价的读法：

1. **位姿描述**：$T_{AB}$ 表示坐标系 `{B}` 相对于 `{A}` 的位姿——前 3 列是 `{B}` 的三根单位轴在 `{A}` 中的方向，第 4 列是 `{B}` 原点在 `{A}` 中的坐标。
2. **坐标映射**：已知同一点在 `{B}` 中的坐标 $p^B$，左乘 $T_{AB}$ 即可换算为它在 `{A}` 中的坐标：
   $$
   p^A = T_{AB} \cdot p^B
   $$

### 2.2 下标消去法（链式法则）

多级坐标系串联时，相邻下标相同即可消去：

$$
T_{AC} = T_{AB} \cdot T_{BC}, \qquad p^A = T_{AB} \cdot T_{BC} \cdot p^C
$$

这套记号能直接检查乘法顺序是否写反：只要中间下标对不上（例如把 $T_{AB} \cdot T_{CB}$ 直接相乘），就说明需要先对其中一个矩阵求逆。

### 2.3 解析求逆

$T_{AB}$ 的逆矩阵 $T_{BA} = T_{AB}^{-1}$ 表示反向变换（`{A}` 相对于 `{B}` 的位姿）。因为旋转矩阵满足正交性 $R^{-1} = R^T$，**不需要做通用的 $4 \times 4$ 矩阵求逆**，直接按分块公式解析计算：

$$
T_{BA} = T_{AB}^{-1} = \begin{bmatrix} R^T & -R^T t \\ \mathbf{0}^T & 1 \end{bmatrix}
$$

解析求逆既快又不会引入数值漂移，也能严格保持旋转块的正交性。

## 三、左乘与右乘：核心区别

矩阵乘法不满足交换律，即 $\Delta T \cdot T \neq T \cdot \Delta T$。设物体当前在世界坐标系下的位姿为 $T$，现在要对它施加一个增量变换 $\Delta T$，**乘在左边还是右边，决定了 $\Delta T$ 相对哪个坐标系生效**：

| 乘法方式 | 公式 | $\Delta T$ 的参考系 | 典型工程含义 |
| --- | --- | --- | --- |
| **左乘** | $T_{\text{new}} = \Delta T \cdot T$ | **固定参考系**（世界系 / 基坐标系） | 沿世界 $+Z$ 抬高 50 mm；绕世界原点 $Z$ 轴整体公转 $90^\circ$ |
| **右乘** | $T_{\text{new}} = T \cdot \Delta T$ | **当前自身系**（工具系 / 局部坐标系） | 沿铺丝头自身 $+Z$ 前进 50 mm；绕工具自身 $X'$ 轴原地自转 $30^\circ$ |

记忆口诀：**左固定，右自身**。

### 具体算例

假设初始位姿 $T$ 位于原点，但已绕 $Z$ 轴逆时针转了 $90^\circ$（此时自身 $X'$ 指向世界 $+Y$）。现在施加增量 $\Delta T$ = 沿 $X$ 轴平移 $+1$：

- **左乘 $\Delta T \cdot T$**：按固定世界系平移，沿 $X_w$ 走 $+1$，最终原点在 **$(1, 0, 0)$**。
- **右乘 $T \cdot \Delta T$**：按自身坐标系平移，沿 $X'$（即世界 $+Y$）走 $+1$，最终原点在 **$(0, 1, 0)$**。

<figure>
  <img src="/blog/posts/attachments/pose-transform-left-right.svg" alt="左乘（参考系）与右乘（自身系）变换效果对比示意图" />
  <figcaption>图 2　同一增量 ΔT 在左乘（沿世界系）与右乘（沿自身系）下的不同结果</figcaption>
</figure>

同理，如果初始物体在 $(1, 0, 0)$ 处、增量 $\Delta T$ 为绕 $Z$ 轴旋转 $90^\circ$：

- **左乘 $\Delta T \cdot T$**：绕世界原点 $Z_w$ 轴**公转** $90^\circ$，物体连同原点一起甩到 $(0, 1, 0)$；
- **右乘 $T \cdot \Delta T$**：绕自身原点 $Z'$ 轴**自转** $90^\circ$，位置仍留在 $(1, 0, 0)$，仅朝向旋转。

:::tip[与上一篇内旋 / 外旋的对应关系]
上一篇中“**内旋（动轴）右乘，外旋（固定轴）左乘**”，本质上就是这里“左固定、右自身”在纯旋转场景下的特例。
:::

## 四、机器人与 FiberArt 中的坐标系链

在离线编程、标定与仿真中，所有位姿换算都可以直接用下标消去法列出闭环方程：

<figure>
  <img src="/blog/posts/attachments/pose-transform-chain.svg" alt="机器人与工件坐标系链式变换闭环示意图" />
  <figcaption>图 3　机器人运动链与工件轨迹链在世界坐标系下的对齐关系</figcaption>
</figure>

1. **正运动学求 TCP 世界位姿**（全部右乘逐级展开）：
   $$
   T_{W,\text{TCP}} = T_{W,\text{Base}} \cdot T_{\text{Base},\text{Flange}} \cdot T_{\text{Flange},\text{TCP}}
   $$
2. **工件系轨迹点转换到世界系**：
   $$
   T_{W,\text{Target}} = T_{W,\text{Workpiece}} \cdot T_{\text{Workpiece},\text{Target}}
   $$
3. **已知目标 TCP 位姿反求法兰位姿**（右边乘上 $T_{\text{Flange},\text{TCP}}^{-1}$ 消去末端工具）：
   $$
   T_{W,\text{Flange}} = T_{W,\text{Target}} \cdot T_{\text{Flange},\text{TCP}}^{-1}
   $$
4. **已知变位机新法兰零位反求底座世界位姿**（见 [变位机标定](/blog/posts/fiberart-positioner-axis-calibration/) 步骤 5）：
   $$
   T_{W,B}^{\text{new}} = T_{W,F_0}^{\text{new}} \cdot T_{B,F_0}^{-1}
   $$

## 五、左乘与右乘在线演示

调整初始位姿 $T$ 与增量变换 $\Delta T$（或点击顶部经典案例），右侧 3D 视图会同时绘制初始坐标系（灰虚线）、**左乘结果 $\Delta T \cdot T$**（橙色）与**右乘结果 $T \cdot \Delta T$**（蓝色），下方同步显示两个 $4 \times 4$ 齐次矩阵。

<div class="fa-pose-lab not-content" data-fa-tf-lab>
  <div class="fa-pose-lab-head">
    <h3 class="fa-pose-lab-title">4×4 齐次变换：左乘 vs 右乘</h3>
    <div class="fa-pose-presets">
      <button type="button" class="fa-pose-preset" data-tf-preset="rot90-tx">先转 90° 再沿 X 平移</button>
      <button type="button" class="fa-pose-preset" data-tf-preset="orbit-spin">公转 vs 自转</button>
      <button type="button" class="fa-pose-preset" data-tf-preset="tool-feed">沿工具 Z 进给</button>
      <button type="button" class="fa-pose-preset" data-tf-preset="compound">复合变换</button>
    </div>
  </div>
  <div class="fa-pose-grid">
    <div class="fa-pose-panel">
      <div class="fa-tf-group">
        <div class="fa-tf-group-title">初始位姿 T（相对世界系，ZYX 内旋）</div>
        <div class="fa-pose-t-grid">
          <label>X (m)<input class="fa-pose-num" type="number" step="0.1" data-tf-base="0" /></label>
          <label>Y (m)<input class="fa-pose-num" type="number" step="0.1" data-tf-base="1" /></label>
          <label>Z (m)<input class="fa-pose-num" type="number" step="0.1" data-tf-base="2" /></label>
          <label>Rz (°)<input class="fa-pose-num" type="number" step="15" data-tf-base="3" /></label>
          <label>Ry (°)<input class="fa-pose-num" type="number" step="15" data-tf-base="4" /></label>
          <label>Rx (°)<input class="fa-pose-num" type="number" step="15" data-tf-base="5" /></label>
        </div>
      </div>
      <div class="fa-tf-group">
        <div class="fa-tf-group-title">增量变换 ΔT</div>
        <div class="fa-pose-t-grid">
          <label>ΔX (m)<input class="fa-pose-num" type="number" step="0.1" data-tf-delta="0" /></label>
          <label>ΔY (m)<input class="fa-pose-num" type="number" step="0.1" data-tf-delta="1" /></label>
          <label>ΔZ (m)<input class="fa-pose-num" type="number" step="0.1" data-tf-delta="2" /></label>
          <label>ΔRz (°)<input class="fa-pose-num" type="number" step="15" data-tf-delta="3" /></label>
          <label>ΔRy (°)<input class="fa-pose-num" type="number" step="15" data-tf-delta="4" /></label>
          <label>ΔRx (°)<input class="fa-pose-num" type="number" step="15" data-tf-delta="5" /></label>
        </div>
      </div>
      <p class="fa-pose-desc">左乘位置：<code data-tf-left-pos></code>　｜　右乘位置：<code data-tf-right-pos></code></p>
    </div>
    <div class="fa-pose-panel">
      <div class="fa-pose-canvas-wrap">
        <div class="fa-pose-canvas" data-tf-canvas aria-label="左乘与右乘 3D 坐标系实时对比"></div>
        <div class="fa-pose-canvas-hint">
          <span><b style="color:#64748b">半透明灰</b> 初始　<b style="color:#d97706">橙</b> 左乘　<b style="color:#2563eb">蓝</b> 右乘</span>
          <span>左键旋转 · 滚轮缩放</span>
        </div>
      </div>
    </div>
  </div>
  <div class="fa-tf-mats">
    <div class="fa-pose-matrix-box">
      <div class="fa-pose-matrix-label">左乘结果 ΔT · T（固定参考系）</div>
      <div class="fa-tf-mat4" data-tf-left-mat></div>
    </div>
    <div class="fa-pose-matrix-box">
      <div class="fa-pose-matrix-label">右乘结果 T · ΔT（当前自身系）</div>
      <div class="fa-tf-mat4" data-tf-right-mat></div>
    </div>
  </div>
</div>

<script type="module" src="/scripts/pose-transform-lab-3d.js"></script>

相关文档：[空间位姿的表示方法与格式转换](/blog/posts/fiberart-pose-representations/) · [机器人正运动学：从 DH 参数到串联六轴与龙门机床](/blog/posts/fiberart-forward-kinematics/) · [位姿与标定进阶文档](/advanced/pose_calibration/) · [TCP 标定](/blog/posts/fiberart-tcp-calibration/) · [工件位姿标定](/blog/posts/fiberart-workpiece-calibration/) · [变位机标定](/blog/posts/fiberart-positioner-axis-calibration/)
