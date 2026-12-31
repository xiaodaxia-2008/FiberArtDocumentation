---
title: 机器人正运动学：从 DH 参数到串联六轴与龙门机床
description: 介绍机器人正运动学的基本原理与 4×4 齐次矩阵连乘方法，分别以通用串联六轴机械臂（标准 DH 法）与六自由度龙门机床（XYZ-ABC）为例推导末端位姿。
template: splash
date: 2026-12-31T17:10:00
categories:
  - FiberArt
tags:
  - 正运动学
  - DH 参数
  - 龙门机床
---

<a class="fa-article-back" href="/blog/">← 返回技术分享</a>

本文承接 [空间位姿的变换：4×4 齐次矩阵、左乘与右乘](/blog/posts/fiberart-pose-transformations/)，介绍机器人**正运动学**（Forward Kinematics）的计算方法，并以**通用串联六轴机械臂**和**六自由度龙门机床**（XYZ-ABC）为例，演示如何通过 $4 \times 4$ 齐次变换矩阵连乘求解末端位姿。

## 一、什么是正运动学

**正运动学**解决的问题是：已知所有关节的当前位置 $q = [q_1, q_2, \dots, q_n]^T$（旋转关节为角度 $\theta_i$，平移关节为位移 $d_i$），计算机器人末端法兰或工具中心点（TCP）在基坐标系下的空间位姿 $T_{0,\text{TCP}}(q)$。

对于串联机构，只要给每一级连杆建立局部坐标系，并写出相邻两级之间的相对齐次变换矩阵 $T_{i-1,i}(q_i)$，再按照上一篇的**右乘链式法则**从基座一路乘到末端，就能直接得到末端位姿：

$$
T_{0,n}(q) = T_{0,1}(q_1) \cdot T_{1,2}(q_2) \cdots T_{n-1,n}(q_n)
$$

若末端安装了工具（偏置矩阵 $T_{n,\text{TCP}}$），再右乘一次即可得到 TCP 在基坐标系下的位姿：

$$
T_{0,\text{TCP}}(q) = T_{0,n}(q) \cdot T_{n,\text{TCP}}
$$

对于**串联机构**而言，正运动学是**解析且唯一**的：给定一组关节值，末端位姿唯一确定，不存在多解问题。

## 二、实例一：通用串联六轴机械臂（DH 法）

串联六轴机械臂由 6 个旋转关节（6R）依次相连，各关节轴线在空间中既存在偏置又存在夹角。工程中常用 **Denavit–Hartenberg（DH）法则**统一建立各连杆坐标系，使每一级相对变换只需 4 个参数即可确定。

<figure>
  <img src="/blog/posts/attachments/fk-6axis-dh.svg" alt="串联六轴机械臂与标准 DH 四参数示意图" />
  <figcaption>图 1　通用串联六轴机械臂（6R）与相邻连杆的标准 DH 四参数变换</figcaption>
</figure>

### 2.1 标准 DH 参数与单级变换矩阵

在标准 DH 约定下，令第 $i$ 个关节的旋转轴为 $Z_{i-1}$，沿 $Z_{i-1}$ 与 $Z_i$ 的公垂线建立 $X_i$ 轴，从坐标系 `{i-1}` 变换到 `{i}` 只需依次执行 4 步**右乘**基本变换：

1. 绕 $Z_{i-1}$ 轴旋转 $\theta_i$（**关节角**，旋转关节变量）；
2. 沿 $Z_{i-1}$ 轴平移 $d_i$（**连杆偏距**，平移关节变量）；
3. 沿新 $X_i$ 轴平移 $a_i$（**连杆长度**）；
4. 绕新 $X_i$ 轴旋转 $\alpha_i$（**连杆扭角**）。

按“右乘（自身系）”规则将 4 个 $4 \times 4$ 基本矩阵连乘：

$$
T_{i-1,i}(\theta_i) = \text{Rot}_z(\theta_i)\,\text{Trans}_z(d_i)\,\text{Trans}_x(a_i)\,\text{Rot}_x(\alpha_i)
$$

展开后即得单级 DH 齐次变换矩阵：

$$
T_{i-1,i} = \begin{bmatrix}
\cos\theta_i & -\sin\theta_i\cos\alpha_i & \sin\theta_i\sin\alpha_i & a_i\cos\theta_i \\
\sin\theta_i & \cos\theta_i\cos\alpha_i & -\cos\theta_i\sin\alpha_i & a_i\sin\theta_i \\
0 & \sin\alpha_i & \cos\alpha_i & d_i \\
0 & 0 & 0 & 1
\end{bmatrix}
$$

:::note[标准 DH 与改进 DH 的区别]
部分资料和厂商手册采用**改进 DH**（Modified DH / Craig 约定），其单级连乘顺序为 $\text{Rot}_x(\alpha_{i-1})\,\text{Trans}_x(a_{i-1})\,\text{Rot}_z(\theta_i)\,\text{Trans}_z(d_i)$。代入厂商参数表前需先确认对应约定，不能混用。
:::

### 2.2 典型工业六轴机械臂的 DH 参数表

以最常见的球形腕工业六轴机械臂为例（前 3 轴决定腕心位置，后 3 轴轴线交于腕心决定末端姿态，如 KUKA KR / ABB IRB / FANUC 6R 系列），其标准 DH 参数如下：

| 关节 $i$ | $\theta_i$（变量） | $d_i$（沿 $Z_{i-1}$） | $a_i$（沿 $X_i$） | $\alpha_i$（绕 $X_i$） | 几何含义 |
| --- | --- | --- | --- | --- | --- |
| **J1** | $\theta_1$ | $d_1$ | $a_1$ | $-\pi/2$ | 底座回转与肩部偏置 |
| **J2** | $\theta_2$ | $0$ | $a_2$ | $0$ | 大臂俯仰（大臂长 $a_2$） |
| **J3** | $\theta_3$ | $0$ | $a_3$ | $-\pi/2$ | 小臂俯仰与肘部偏置 |
| **J4** | $\theta_4$ | $d_4$ | $0$ | $\pi/2$ | 小臂自转（小臂长 $d_4$） |
| **J5** | $\theta_5$ | $0$ | $0$ | $-\pi/2$ | 腕部俯仰 |
| **J6** | $\theta_6$ | $d_6$ | $0$ | $0$ | 法兰自转（腕心到法兰距 $d_6$） |

### 2.3 六级矩阵连乘求解

将当前 6 个关节角 $(\theta_1, \dots, \theta_6)$ 分别代入上式得到 $T_{0,1}$ 至 $T_{5,6}$，从左到右依次相乘即得末端法兰位姿：

$$
T_{0,6} = \underbrace{T_{0,1}(\theta_1)\,T_{1,2}(\theta_2)\,T_{2,3}(\theta_3)}_{T_{0,3}\text{（定位）}} \cdot \underbrace{T_{3,4}(\theta_4)\,T_{4,5}(\theta_5)\,T_{5,6}(\theta_6)}_{T_{3,6}\text{（定向）}}
$$

最终得到的 $4 \times 4$ 矩阵 $T_{0,6}$ 中，右上角 $3 \times 1$ 列向量即为法兰中心在基坐标系下的位置，左上角 $3 \times 3$ 子矩阵即为法兰姿态矩阵（可按第一篇方法转为欧拉角或四元数）。

若机器人安装在外部导轨上，且末端带有铺丝头工具，只需在头尾各乘一个齐次矩阵即可扩展到完整系统：

$$
T_{W,\text{TCP}} = T_{W,\text{Base}}(q_{\text{rail}}) \cdot T_{0,6}(\theta_1, \dots, \theta_6) \cdot T_{\text{Flange},\text{TCP}}
$$

<div class="fa-pose-lab not-content" data-fa-fk-6axis>
  <div class="fa-pose-lab-head">
    <h3 class="fa-pose-lab-title">六轴机械臂（正交球腕）正运动学 3D 演示</h3>
    <div class="fa-pose-presets">
      <button type="button" class="fa-pose-preset" data-fk6-preset="zero">零位</button>
      <button type="button" class="fa-pose-preset" data-fk6-preset="work">常规姿态</button>
      <button type="button" class="fa-pose-preset" data-fk6-preset="reach">前伸作业</button>
      <button type="button" class="fa-pose-preset" data-fk6-preset="singular">腕部奇异 (J5=0°)</button>
    </div>
  </div>
  <div class="fa-pose-grid">
    <div class="fa-pose-canvas-wrap">
      <div class="fa-pose-canvas fa-pose-canvas-tall" data-fk6-canvas></div>
      <div class="fa-pose-canvas-hint">
        <span>鼠标左键旋转 · 滚轮缩放 · 右键平移</span>
        <span><strong style="color:#ef4444">X</strong> / <strong style="color:#22c55e">Y</strong> / <strong style="color:#3b82f6">Z</strong> · <strong style="color:#f59e0b">球腕</strong></span>
      </div>
    </div>
    <div class="fa-pose-panel">
      <div class="fa-tf-group">
        <div class="fa-tf-group-title">关节角（前 3 轴定位，后 3 轴球腕定向）</div>
        <div class="fa-fk-sliders">
          <label class="fa-fk-slider"><span>J1 底座</span><input type="range" min="-180" max="180" step="1" value="20" data-fk6-q /><code data-fk6-qval>20°</code></label>
          <label class="fa-fk-slider"><span>J2 大臂</span><input type="range" min="-120" max="120" step="1" value="15" data-fk6-q /><code data-fk6-qval>15°</code></label>
          <label class="fa-fk-slider"><span>J3 小臂</span><input type="range" min="-135" max="135" step="1" value="-25" data-fk6-q /><code data-fk6-qval>-25°</code></label>
          <label class="fa-fk-slider"><span>J4 腕滚</span><input type="range" min="-180" max="180" step="1" value="0" data-fk6-q /><code data-fk6-qval>0°</code></label>
          <label class="fa-fk-slider"><span>J5 腕俯</span><input type="range" min="-125" max="125" step="1" value="45" data-fk6-q /><code data-fk6-qval>45°</code></label>
          <label class="fa-fk-slider"><span>J6 法兰</span><input type="range" min="-180" max="180" step="1" value="0" data-fk6-q /><code data-fk6-qval>0°</code></label>
        </div>
      </div>
      <div class="fa-pose-matrix-box">
        <div class="fa-pose-matrix-label">末端齐次变换矩阵 T<sub>0,6</sub>（右列高亮为位置）</div>
        <div class="fa-tf-mat4" data-fk6-mat></div>
        <p class="fa-pose-desc" style="margin-top:0.5rem;">位置：<code data-fk6-pos>—</code>　|　KUKA ABC：<code data-fk6-abc>—</code></p>
      </div>
    </div>
  </div>
</div>

## 三、实例二：六自由度龙门机床（XYZ-ABC）

大型自动铺丝设备与多轴数控龙门机床通常采用**三正交直线轴 + 三轴旋转摆头**（XYZ-ABC）的 6 自由度结构：

- **三个平移轴**（直线导轨）：龙门大梁沿 $X$ 移动 $x$，横梁滑鞍沿 $Y$ 移动 $y$，滑枕沿 $Z$ 移动 $z$；
- **三个旋转轴**（末端万向摆头）：绕三个正交轴依次旋转 $A$、$B$、$C$（常见串联顺序如 `C → B → A` 或 `C → A → B`，下面以 `C → B → A` 为例）。

<figure>
  <img src="/blog/posts/attachments/fk-gantry-xyzabc.svg" alt="六自由度龙门机床 XYZ 平移轴与 ABC 旋转头结构示意图" />
  <figcaption>图 2　六自由度龙门机床（XYZ + CBA 摆头）的运动链与矩阵右乘结构</figcaption>
</figure>

### 3.1 直接用基本变换矩阵连乘

龙门机床的每根轴天然沿正交坐标方向运动，**不需要强行按 DH 规则重构坐标系**，直接按物理父子顺序把平移矩阵、结构偏置矩阵与旋转矩阵依次右乘更为清晰：

$$
T_{0,\text{TCP}} = \text{Trans}_x(x)\,\text{Trans}_y(y)\,\text{Trans}_z(z) \cdot T_{\text{off},1} \cdot \text{Rot}_z(c) \cdot T_{\text{off},2} \cdot \text{Rot}_y(b) \cdot T_{\text{off},3} \cdot \text{Rot}_x(a) \cdot T_{\text{Flange},\text{TCP}}
$$

其中：

- $\text{Trans}_x(x)\,\text{Trans}_y(y)\,\text{Trans}_z(z) = \begin{bmatrix} I & [x, y, z]^T \\ \mathbf{0}^T & 1 \end{bmatrix}$，三个纯平移矩阵满足交换律，乘积直接合为一个平移块；
- $T_{\text{off},1}, T_{\text{off},2}, T_{\text{off},3}$ 为机械结构上的固定安装偏置（如滑枕零位偏置、摆头转轴偏心距）；
- $\text{Rot}_z(c), \text{Rot}_y(b), \text{Rot}_x(a)$ 按摆头实际机械串联顺序右乘（若机床摆头为 `C → A → B`，将对应旋转矩阵顺序改为 $\text{Rot}_z(c)\,\text{Rot}_x(a)\,\text{Rot}_y(b)$ 即可）。

### 3.2 理想无偏心情况：平移与旋转完全解耦

若摆头三根旋转轴交于同一点（$T_{\text{off},1} = T_{\text{off},2} = T_{\text{off},3} = I$）且暂不考虑工具偏置，连乘结果可直接化简为：

$$
T_{0,6} = \begin{bmatrix}
R_z(c)\,R_y(b)\,R_x(a) & \begin{matrix} x \\ y \\ z \end{matrix} \\
\mathbf{0}^T & 1
\end{bmatrix}
$$

此时：
- 末端原点位置就是三直线轴读数 $(x, y, z)$；
- 末端姿态直接对应内旋 `Z-Y'-X''` 欧拉角 $(c, b, a)$。

### 3.3 存在摆头偏心与工具偏置时（RTCP 补偿来源）

实际龙门铺丝机中，压辊中心（TCP）相对摆头旋转中心存在固定偏置 $p_{\text{tcp}}$（设 $T_{\text{Flange},\text{TCP}} = \begin{bmatrix} R_{\text{tcp}} & p_{\text{tcp}} \\ \mathbf{0}^T & 1 \end{bmatrix}$）。右乘后得到：

$$
T_{0,\text{TCP}} = \begin{bmatrix}
R(c, b, a)\,R_{\text{tcp}} & \begin{bmatrix} x \\ y \\ z \end{bmatrix} + R(c, b, a)\,p_{\text{tcp}} \\
\mathbf{0}^T & 1
\end{bmatrix}
$$

可以看到，只要 $p_{\text{tcp}} \neq \mathbf{0}$，摆头旋转 $(c, b, a)$ 就会带动 TCP 产生附加空间位移 $R(c, b, a)\,p_{\text{tcp}}$。数控系统中常说的 **RTCP**（Rotated Tool Center Point，刀尖点跟随），本质上就是根据这一正运动学关系，在旋转轴转动时自动反向补偿 $(x, y, z)$ 直线轴坐标，使 TCP 保持在目标轨迹点上。

<div class="fa-pose-lab not-content" data-fa-fk-gantry>
  <div class="fa-pose-lab-head">
    <h3 class="fa-pose-lab-title">六自由度龙门机床（XYZ + CBA 摆头）3D 演示</h3>
    <div class="fa-pose-presets">
      <button type="button" class="fa-pose-preset" data-fkg-preset="zero">零位</button>
      <button type="button" class="fa-pose-preset" data-fkg-preset="tilt">倾斜铺放</button>
      <button type="button" class="fa-pose-preset" data-fkg-preset="swing">B 轴摆动</button>
      <button type="button" class="fa-pose-preset" data-fkg-preset="corner">角落加工</button>
    </div>
  </div>
  <div class="fa-pose-grid">
    <div class="fa-pose-canvas-wrap">
      <div class="fa-pose-canvas fa-pose-canvas-tall" data-fkg-canvas></div>
      <div class="fa-pose-canvas-hint">
        <span>鼠标左键旋转 · 滚轮缩放 · 右键平移</span>
        <span><strong style="color:#f59e0b">CBA 摆头</strong> · <strong style="color:#dc2626">TCP</strong></span>
      </div>
    </div>
    <div class="fa-pose-panel">
      <div class="fa-tf-group">
        <div class="fa-tf-group-title">直线轴 (m) 与摆头转角 (°)</div>
        <div class="fa-fk-sliders">
          <label class="fa-fk-slider"><span>X 龙门</span><input type="range" min="-1.0" max="1.0" step="0.05" value="0.25" data-fkg-q /><code data-fkg-qval>0.25 m</code></label>
          <label class="fa-fk-slider"><span>Y 滑鞍</span><input type="range" min="-0.8" max="0.8" step="0.05" value="0.15" data-fkg-q /><code data-fkg-qval>0.15 m</code></label>
          <label class="fa-fk-slider"><span>Z 滑枕</span><input type="range" min="0.4" max="1.2" step="0.05" value="0.85" data-fkg-q /><code data-fkg-qval>0.85 m</code></label>
          <label class="fa-fk-slider"><span>C 轴</span><input type="range" min="-180" max="180" step="1" value="20" data-fkg-q /><code data-fkg-qval>20°</code></label>
          <label class="fa-fk-slider"><span>B 轴</span><input type="range" min="-90" max="90" step="1" value="30" data-fkg-q /><code data-fkg-qval>30°</code></label>
          <label class="fa-fk-slider"><span>A 轴</span><input type="range" min="-180" max="180" step="1" value="-15" data-fkg-q /><code data-fkg-qval>-15°</code></label>
        </div>
        <label style="display:flex;align-items:center;gap:0.45rem;font-size:0.78rem;margin-top:0.2rem;cursor:pointer;">
          <input type="checkbox" checked data-fkg-tcp />启用工具偏置 p<sub>tcp</sub> = (0, 0, -0.28) m（旋转带动 TCP 位移）
        </label>
      </div>
      <div class="fa-pose-matrix-box">
        <div class="fa-pose-matrix-label">末端齐次变换矩阵 T<sub>0,TCP</sub>（右列高亮为 TCP 位置）</div>
        <div class="fa-tf-mat4" data-fkg-mat></div>
        <p class="fa-pose-desc" style="margin-top:0.5rem;">TCP 世界坐标：<code data-fkg-pos>—</code></p>
      </div>
    </div>
  </div>
</div>

<script type="module" src="/scripts/fk-robots-3d.js"></script>

## 四、两种构型正运动学对比

| 对比项 | 通用串联六轴机械臂（6R） | 六自由度龙门机床（XYZ-ABC） |
| --- | --- | --- |
| **关节组成** | 6 个旋转关节 | 3 个正交平移关节 + 3 个旋转关节 |
| **常用建模方式** | 标准 DH 或改进 DH 参数表 | 按物理父子顺序直接连乘 $\text{Trans}$ / $\text{Rot}$ 与结构偏置 |
| **位置与姿态耦合** | 强耦合（每个关节角同时影响末端位置与姿态） | 摆头中心处完全解耦；计入偏心或 TCP 后产生摆长耦合 |
| **核心计算方式** | 6 级 $4 \times 4$ 齐次矩阵依次右乘 | 3 个平移合并 + 3 级旋转与偏置矩阵依次右乘 |
| **典型应用场景** | 复杂曲面铺丝、灵巧避障、中小尺寸工件 | 超大尺寸机翼/机身铺丝、高刚度多轴数控加工 |

在 FiberArt 场景树中，无论是串联六轴机械臂、龙门机床、外部导轨还是旋转变位机，底层均采用统一的父子节点 $4 \times 4$ 齐次变换链逐级右乘计算各节点的世界位姿。

相关文档：[空间位姿的表示方法与格式转换](/blog/posts/fiberart-pose-representations/) · [空间位姿的变换：4×4 齐次矩阵、左乘与右乘](/blog/posts/fiberart-pose-transformations/) · [多轴联动系统运动学设置](/advanced/kinematics/)
