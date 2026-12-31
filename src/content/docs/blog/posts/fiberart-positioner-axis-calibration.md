---
title: 变位机标定原理与 FiberArt 操作说明
description: 介绍单轴旋转变位机的旋转轴线、正方向与法兰端面中心标定原理（空间圆拟合），以及 FiberArt 中的一键读取与应用步骤。
template: splash
date: 2026-12-31T12:55:00
categories:
  - FiberArt
tags:
  - 变位机标定
  - 标定原理
  - 操作指南
---

<a class="fa-article-back" href="/blog/">← 返回技术分享</a>

本文介绍单轴旋转变位机（`PositionerNode`）的旋转轴线、旋转正方向及法兰端面中心标定原理，以及在 FiberArt 中的完整操作步骤。

## 一、标定原理

### 1.1 空间圆拟合与端面投影

在变位机法兰盘边缘安装一个**偏心标记点**（距轴心半径越大，角度与轴向精度越高）。将变位机旋转至多个不同角度 $\theta_i$，使用已完成 TCP 标定的机器人依次触碰该标记点，记录世界坐标系下的 TCP 位置 $p_i$ 及对应变位机关节角 $\theta_i$。

各采样点落在与旋转轴垂直的同一空间圆上。在此基础上，只需在变位机法兰端面额外触碰 **1 个端面点** $p_{\text{face}}$，即可将圆心沿旋转轴线投影至端面，一次标定同时确定：

1. **旋转轴线与圆心 $(c, r)$**；
2. **符合右手定则的旋转正方向 $\hat{a}$**；
3. **法兰端面中心 $O$**。

<figure>
  <img src="/blog/posts/attachments/positioner-calibration-principle.svg" alt="单轴旋转变位机轴线与法兰端面标定原理示意图" />
  <figcaption>图 1　单轴旋转变位机轴线与法兰端面标定原理示意图</figcaption>
</figure>

### 1.2 求解步骤与质量评估

<figure>
  <img src="/blog/posts/attachments/positioner-calibration-steps.svg" alt="变位机轴线标定求解流程示意图" />
  <figcaption>图 2　变位机轴线标定求解流程示意图</figcaption>
</figure>

1. **SVD 拟合旋转平面**：对去质心点集矩阵 $Q$ 计算协方差并做 SVD 分解，最小奇异值对应的右奇异向量即为旋转平面法向量（轴方向 $\pm\hat{a}$），同时计算各点到平面的距离均方根 **平面残差 `plane RMS`**。
2. **2D 最小二乘圆拟合**：在垂直于 $\hat{a}$ 的正交基平面内投影为 $(x_i, y_i)$，线性求解圆方程：
   $$
   2 x_i c_x + 2 y_i c_y + d = x_i^2 + y_i^2
   $$
   还原三维圆心 $c$ 与拟合半径 $r = \sqrt{c_x^2 + c_y^2 + d}$，并计算 **半径残差 `radius RMS`**。
3. **判定旋转正方向 $\hat{a}$**：对满足包裹角差 $|\Delta\theta_{ij}| \in (0, 170^\circ)$ 的所有采样点对统计 $\Delta\theta_{ij} \cdot \frac{((p_i - c) \times (p_j - c)) \cdot \hat{a}}{\|p_i - c\|\|p_j - c\|}$ 的符号；若为负则翻转 $\hat{a} \leftarrow -\hat{a}$。该策略不受采样顺序和 $\pm 180^\circ$ 跳变影响。随后计算理论相位与关节角的 **角度残差 `angle RMS`**。
4. **投影法兰端面中心 $O$**：利用法兰端面点 $p_{\text{face}}$ 将圆心沿轴线投影至端面：
   $$
   O = c + \big((p_{\text{face}} - c) \cdot \hat{a}\big)\hat{a}
   $$

:::tip[采样建议]
- 至少采集 **3 组**不共线的标记点采样，建议采集 **4～8 组**，角度跨度尽量覆盖 $120^\circ \sim 360^\circ$。
- 计算完成后重点关注三项 **RMS 残差**（平面、半径、角度）：残差越大通常说明标记点未对准、关节角抄错或机械存在明显跳动。
:::

## 二、FiberArt 软件操作步骤

<figure>
  <img src="/blog/posts/attachments/positioner-calibration-ui.svg" alt="FiberArt 变位机标定面板界面示意图" />
  <figcaption>图 3　FiberArt 变位机标定面板界面示意图</figcaption>
</figure>

### 步骤 1：打开变位机标定面板

在顶部菜单栏依次点击 **功能 → 标定 → 变位机标定**（英文：**Functions → Calibration → Positioner Calibration**）。顶部 **机器人：** 与 **变位机：** 选择框会自动选中当前选中节点或默认仿真组中的对应设备。

### 步骤 2：采集标记点圆周数据

1. 在变位机法兰边缘固定一个偏心标记点。
2. 旋转变位机到一个新角度，并确保仿真组中的机器人与变位机关节角度已与实际设备同步。
3. 控制机器人 TCP 对准标记点，点击 **标记点圆周采样** 工具栏中的 **读取数据**。软件会同时读取：
   - 机器人当前 **TCP 世界坐标**（`robot->GetTipPose().translation()`，自动包含导轨 / 外部轴位移）；
   - 当前 **变位机关节角度**（`positioner->GetJointPositions()[0]`）。
4. 重复旋转与读取，采集至少 **3 组**（建议 **4～8 组**）。

表格以紧凑样式显示 `X / Y / Z / 角度` 四列，双击单元格可使用内部 `LengthDoubleSpinBox` / `AngleDoubleSpinBox` 编辑，并随底部状态栏全局单位自动换算；也支持 **粘贴** 或 `Ctrl+V` 批量导入多行数值（按当前显示单位解析）。

### 步骤 3：读取法兰端面点

控制机器人 TCP 触碰变位机法兰安装端面上的任意一点（保证同步），点击 **法兰端面点** 区域的 **读取 TCP**（也可直接在三个输入框中按当前长度单位输入坐标）。

### 步骤 4：计算并核对残差

点击 **计算**。面板底部只读文本框 **结果：** 会显示：

- **法兰端面中心（m）**：`X / Y / Z`
- **旋转正方向轴线**：单位方向向量
- **拟合半径（mm）**
- **残差 RMS**：平面（mm）、半径（mm）、角度（°）

同时软件会自动将标定坐标系（原点位于端面中心、`+Z` 沿旋转正方向）以 7 元素 JSON 数组 `[x, y, z, i, j, k, w]` 复制到剪贴板。

:::note[如何理解三项 RMS 残差？]
**RMS（Root Mean Square，均方根误差）**计算公式为 $\sqrt{\frac{1}{N}\sum_{i=1}^{N} e_i^2}$，数值越小说明拟合越一致：
- **平面 RMS（mm）**：各采样点到拟合旋转平面的平均垂直偏差。偏大时通常说明轴向有窜动或标记点高度触碰不稳定。
- **半径 RMS（mm）**：各采样点到拟合圆心的水平距离与拟合半径 $r$ 的偏差。偏大时通常说明径向跳动明显、个别点未对准标记点或机器人 TCP 存在误差。
- **角度 RMS（°）**：实测圆周角位置与记录关节角 $\theta_i$（扣除统一相位零点后）的偏差。偏大时通常说明变位机读数未与仿真同步、抄错角度或存在明显反向间隙。
:::

### 步骤 5：一键应用到变位机

核对各项残差合理后，点击 **应用到变位机**。软件会按如下关系更新变位机节点的底座位姿（无需手动换算）：

1. 通过最小旋转 `FromTwoVectors(cur_axis, target_axis)` 将变位机当前旋转轴对齐至标定正方向 $\hat{a}$（尽可能保留原有绕轴零位姿态）；
2. 将零位法兰面中心平移至标定端面中心 $O$；
3. 按 $T_{W,B}^{\text{new}} = T_{W,F_0}^{\text{new}} \cdot T_{\text{base}, F_0}^{-1}$ 写回 `positioner->SetBasePoseInWorld(...)`。

应用完成后，可在 3D 视图中转动变位机关节核对旋转方向与法兰端面位置是否与现场一致。

## 三、常见错误提示与处理

| 提示信息 | 原因与处理方法 |
| --- | --- |
| `at least three positioner samples are required` | 有效圆周采样少于 3 组。补齐至少 3 组不同角度的数据。 |
| `samples must contain at least three non-collinear points` | 采样点共线或过于集中。增大标记点偏心半径与角度跨度后重新采样。 |
| `joint angles do not provide enough rotation direction information` | 各组关节角完全相同或均相差 180° 左右导致无法判定正方向。增加覆盖不同象限的采样角度。 |
| `Please read or enter a point on the flange face.` | 尚未设置法兰端面点。点击 **读取 TCP** 或手动填入端面点坐标。 |
| 角度残差 `angle RMS` 明显偏大 | 检查变位机实际角度与仿真节点读数是否同步、单位（`°` / `rad`）是否一致。 |

标定系列相关文章：[TCP 标定](/blog/posts/fiberart-tcp-calibration/) · [工件位姿标定](/blog/posts/fiberart-workpiece-calibration/) · [位姿与标定进阶文档](/advanced/pose_calibration/)
