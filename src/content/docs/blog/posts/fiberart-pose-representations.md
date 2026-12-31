---
title: 空间位姿的表示方法与格式转换
description: 介绍三维空间位姿的平移与旋转表示方法（旋转矩阵、欧拉角、轴角、四元数）、格式间转换关系以及常见工业机器人的姿态定义。
template: splash
date: 2026-12-31T16:15:00
categories:
  - FiberArt
tags:
  - 位姿表示
  - 欧拉角
  - 四元数
---

<a class="fa-article-back" href="/blog/">← 返回技术分享</a>

本文介绍三维空间中刚体位姿（平移与姿态）的常用表示方法、各格式之间的转换关系以及主流工业机器人的姿态定义，并在文末提供在线姿态转换工具。

刚体在三维空间中的**位姿**（Pose）由两部分组成：**平移**（位置）与**姿态**（旋转）。

<figure>
  <img src="/blog/posts/attachments/pose-translation-and-rotation.svg" alt="空间位姿由平移位置与旋转姿态两部分组成示意图" />
  <figcaption>图 1　空间位姿由平移（位置）与姿态（旋转）两部分组成</figcaption>
</figure>

## 一、平移表示

平移用于描述目标坐标系原点在参考坐标系中的位置，由三维向量 $t = (X, Y, Z)$ 表示，分别对应沿参考坐标系 $X$、$Y$、$Z$ 轴的有向距离。

平移表示本身唯一且无歧义，实际使用时只需核对两项约定：

1. **长度单位**：机器人示教器通常使用**毫米（mm）**，仿真内核与数据交换格式（如 FiberArt 的 JSON 位姿）通常使用**米（m）**。
2. **参考坐标系**：同一空间点在世界坐标系、机器人基坐标系与工件坐标系下的坐标值不同，传递数据时必须明确参考系。

## 二、姿态表示

姿态用于描述目标坐标系相对参考坐标系的朝向。三维旋转不满足交换律（绕不同轴的旋转顺序互换，最终姿态不同），工程中主要使用以下四种表示方式。

### 2.1 旋转矩阵

将目标坐标系的三根单位坐标轴 $\mathbf{x}'$、$\mathbf{y}'$、$\mathbf{z}'$ 在参考坐标系下的方向向量按列排列，即构成 $3 \times 3$ **旋转矩阵（Rotation Matrix）**：

$$
R = \begin{bmatrix} \mathbf{x}' & \mathbf{y}' & \mathbf{z}' \end{bmatrix}
$$

旋转矩阵满足正交条件 $R^T R = I$ 且 $\det(R) = 1$。

- **优点**：几何含义直接、全局无奇异点，可直接用于坐标变换 $p' = R \cdot p + t$。
- **缺点**：三维旋转只有 3 个自由度，但矩阵需要存储 9 个数值，既冗余也不便于人工读写。

### 2.2 欧拉角

**欧拉角**（Euler Angles）将任意空间旋转拆解为绕坐标轴依次进行的 3 次基本旋转，仅用 3 个角度即可表示，是最便于人工读写的格式。使用欧拉角必须同时明确以下两个概念：

1. **内旋（Intrinsic）与外旋（Extrinsic）**
   - **内旋（动轴旋转）**：每次旋转均绕**随物体同步转动后的新坐标轴**进行，记作如 `Z-Y'-X''`，对应旋转矩阵**右乘**。
   - **外旋（固定轴旋转）**：每次旋转均绕**固定不动的参考坐标轴**进行，记作如 `X-Y-Z`，对应旋转矩阵**左乘**。
   - **等价关系**：将内旋的轴序与角度完全倒序，即为等价的外旋。例如内旋 `Z-Y'-X''`（角度 $\alpha, \beta, \gamma$）与外旋 `X-Y-Z`（角度 $\gamma, \beta, \alpha$）对应同一个旋转矩阵 $R_z(\alpha) R_y(\beta) R_x(\gamma)$。

<figure>
  <img src="/blog/posts/attachments/pose-intrinsic-vs-extrinsic.svg" alt="内旋（动轴）与外旋（固定轴）对比示意图" />
  <figcaption>图 2　内旋（动轴右乘）与外旋（固定轴左乘）的等价关系</figcaption>
</figure>

2. **万向节锁（Gimbal Lock）**
   - 当第二次旋转使第一旋转轴与第三旋转轴重合时（例如 `XYZ` / `ZYX` 中间角为 $\pm 90^\circ$，或 `ZYZ` 中间角为 $0^\circ / 180^\circ$），系统失去一个旋转自由度。
   - 此时第一角与第三角产生相同的旋转效果，从旋转矩阵反算欧拉角存在无穷多组等价解，容易引发角度跳变。

### 2.3 轴角与旋转向量

根据欧拉旋转定理，三维空间中的任意旋转均等价于绕某一单位轴 $\hat{k} = (k_x, k_y, k_z)$ 旋转角度 $\theta$。将旋转轴与旋转角合并为一个三维向量，即得到**旋转向量（Axis-Angle / Rotation Vector）**：

$$
\mathbf{r} = \theta \cdot \hat{k} = (r_x, r_y, r_z)
$$

其中向量方向表示旋转轴（遵循右手定则），向量模长 $\|\mathbf{r}\|$ 表示旋转角 $\theta$。**UR**（Universal Robots）机器人即采用该格式（控制器原生单位为弧度，FiberArt 界面以度输入）。

### 2.4 四元数

**单位四元数**（Unit Quaternion）由轴角经半角形式定义：

$$
q = (i,\, j,\, k,\, w) = \left(\hat{k}_x \sin\frac{\theta}{2},\; \hat{k}_y \sin\frac{\theta}{2},\; \hat{k}_z \sin\frac{\theta}{2},\; \cos\frac{\theta}{2}\right)
$$

满足单位约束 $i^2 + j^2 + k^2 + w^2 = 1$。

- **优点**：仅用 4 个数表示，无万向节锁，支持平滑球面线性插值（Slerp），连续复合旋转计算量小且易于归一化。
- **双倍覆盖**：$q$ 与 $-q$ 表示完全相同的空间姿态。

:::caution[注意分量排列顺序]
工程软件中四元数存在两种常见顺序，跨平台传输时需提前核对：
- **`[i, j, k, w]`（虚部在前、实部在后）**：FiberArt、ROS、Eigen 等采用该顺序，单位姿态为 `[0, 0, 0, 1]`。
- **`[w, x, y, z]`（实部在前、虚部在后）**：ABB 机器人与部分数学库采用该顺序，单位姿态为 `[1, 0, 0, 0]`。
:::

## 三、姿态表示之间的转换

不同格式之间无需逐一推导直接转换公式。标准做法是以**旋转矩阵 $R$** 或**单位四元数 $q$** 作为中间表示：先将源格式转为 $R$（或 $q$），再转换为目标格式。

<figure>
  <img src="/blog/posts/attachments/pose-representations-overview.svg" alt="常见姿态表示方法之间的转换枢纽示意图" />
  <figcaption>图 3　以旋转矩阵 R / 单位四元数 q 作为中间枢纽进行格式转换</figcaption>
</figure>

| 转换路径 | 计算方式 |
| --- | --- |
| **欧拉角 → 旋转矩阵 $R$** | 按约定顺序将 3 个单轴旋转矩阵相乘（内旋右乘，外旋左乘）。 |
| **旋转矩阵 $R$ → 欧拉角** | 对矩阵元素使用 `asin` / `acos` 与 `atan2` 反解；处于奇异点时固定其中一个角并合并求解。 |
| **轴角 $(\hat{k}, \theta)$ ↔ 四元数 $q$** | 直接按半角公式 $\big(\hat{k}\sin(\theta/2),\, \cos(\theta/2)\big)$ 互转，无奇异点。 |
| **四元数 $q$ ↔ 旋转矩阵 $R$** | 正向直接展开二次项；反向采用 Shepperd 方法选取矩阵最大对角分量开方，保证数值稳定。 |

## 四、常见工业机器人的姿态定义

不同机器人厂商沿用了各自的姿态约定，下表汇总了常见品牌及 FiberArt 对应格式：

| 机器人品牌 / 格式 | 参数名 | 旋转约定 | 矩阵相乘顺序 | 注意事项 |
| --- | --- | --- | --- | --- |
| **KUKA**（`KukaABC`） | `A / B / C` | 内旋 `Z-Y'-X''` | $R_z(A)\,R_y(B)\,R_x(C)$ | A 绕 Z、B 绕新 Y、C 绕新 X |
| **FANUC**（`FanucWPR`） | `W / P / R` | 外旋 `X-Y-Z` | $R_z(R)\,R_y(P)\,R_x(W)$ | 与 KUKA ABC 数学等价，分量顺序相反（`W=C, P=B, R=A`） |
| **Mitsubishi MELFA**（`MitsubishiABC`） | `A / B / C` | 外旋 `X-Y-Z` | $R_z(C)\,R_y(B)\,R_x(A)$ | 与 KUKA 同名但顺序完全相反（A 绕 X、C 绕 Z） |
| **Kawasaki**（`KawasakiOAT`） | `O / A / T` | 内旋 `Z-Y'-Z''` | $R_z(O)\,R_y(A)\,R_z(T)$ | ZYZ 欧拉角，中间角 $A=0^\circ/180^\circ$ 为奇异点 |
| **Yaskawa 安川** | `Rx / Ry / Rz` | 外旋 `X-Y-Z` | $R_z(R_z)\,R_y(R_y)\,R_x(R_x)$ | 与 FANUC WPR 旋转约定一致 |
| **UR**（`URAngleAxis`） | `OX / OY / OZ` | 轴角 / 旋转向量 | $\exp([\mathbf{r}]_\times)$ | 控制器原生单位为弧度；FiberArt 编辑器以度输入 |
| **ABB**（`Orient`） | `q1, q2, q3, q4` | 单位四元数 | — | 分量顺序为 `[w, x, y, z]`，实部在首位 |

:::tip[常见混用排查]
1. **KUKA `ABC` 与三菱 `ABC`**：参数名相同，但 KUKA 为内旋 `Z-Y'-X''`，三菱为外旋 `X-Y-Z`，首尾两轴互换。
2. **FiberArt 四元数与 ABB 四元数**：FiberArt 为 `[i, j, k, w]`，ABB 为 `[w, x, y, z]`。
:::

## 五、在线姿态转换

选择任意输入格式并调整数值或滑块，右侧 3D 视图（支持鼠标拖动旋转视角）与下方各格式等价结果、$3 \times 3$ 旋转矩阵及 FiberArt JSON 将同步更新。

<div class="fa-pose-lab not-content" data-fa-pose-lab>
  <div class="fa-pose-lab-head">
    <h3 class="fa-pose-lab-title">空间位姿转换器</h3>
    <div class="fa-pose-presets">
      <button type="button" class="fa-pose-preset" data-pose-preset="identity">归零</button>
      <button type="button" class="fa-pose-preset" data-pose-preset="yaw90">Z 轴 90°</button>
      <button type="button" class="fa-pose-preset" data-pose-preset="gimbal">万向节锁</button>
      <button type="button" class="fa-pose-preset" data-pose-preset="tooldown">工具朝下 (180°)</button>
      <button type="button" class="fa-pose-preset" data-pose-preset="compound">复合姿态</button>
    </div>
  </div>
  <div class="fa-pose-grid">
    <div class="fa-pose-panel">
      <div class="fa-pose-row">
        <label for="fa-pose-fmt">输入格式：</label>
        <select id="fa-pose-fmt" class="fa-pose-select" data-pose-format>
          <option value="kuka">KUKA ABC（内旋 Z-Y′-X″）</option>
          <option value="fanuc">FANUC WPR（外旋 X-Y-Z）</option>
          <option value="mitsubishi">Mitsubishi ABC（外旋 X-Y-Z）</option>
          <option value="kawasaki">Kawasaki OAT（内旋 Z-Y′-Z″）</option>
          <option value="ur">UR 轴角（OX, OY, OZ）</option>
          <option value="quat">四元数（I, J, K, W）</option>
          <option value="euler">通用欧拉角（自定义）</option>
        </select>
      </div>
      <div class="fa-pose-row" data-euler-opts hidden>
        <label>模式：</label>
        <select class="fa-pose-select" data-euler-mode>
          <option value="intrinsic">内旋（动轴）</option>
          <option value="extrinsic">外旋（固定轴）</option>
        </select>
        <label>轴序：</label>
        <select class="fa-pose-select" data-euler-seq>
          <option value="XYZ">XYZ</option>
          <option value="ZYX">ZYX</option>
          <option value="XZY">XZY</option>
          <option value="YXZ">YXZ</option>
          <option value="YZX">YZX</option>
          <option value="ZXY">ZXY</option>
          <option value="ZYZ">ZYZ</option>
        </select>
      </div>
      <p class="fa-pose-desc" data-pose-desc></p>
      <div class="fa-gimbal-badge" data-gimbal-badge hidden>当前处于欧拉角奇异点（万向节锁）：第一、三旋转轴重合，反算存在多组等价解。</div>
      <div class="fa-pose-inputs" data-pose-inputs></div>
      <div class="fa-pose-t-grid">
        <label>平移 X (m)<input class="fa-pose-num" type="number" step="0.05" value="0.35" data-pose-t="0" /></label>
        <label>平移 Y (m)<input class="fa-pose-num" type="number" step="0.05" value="-0.15" data-pose-t="1" /></label>
        <label>平移 Z (m)<input class="fa-pose-num" type="number" step="0.05" value="0.42" data-pose-t="2" /></label>
      </div>
    </div>
    <div class="fa-pose-panel">
      <div class="fa-pose-canvas-wrap">
        <div class="fa-pose-canvas" data-pose-canvas aria-label="3D 姿态坐标系实时预览"></div>
        <div class="fa-pose-canvas-hint">
          <span>半透明：世界系　实色：<b style="color:#b42318">X'</b> <b style="color:#157347">Y'</b> <b style="color:#1a56db">Z'</b></span>
          <span>左键旋转 · 滚轮缩放</span>
        </div>
      </div>
      <div class="fa-pose-matrix-box">
        <div class="fa-pose-matrix-label">3 × 3 旋转矩阵 R</div>
        <div class="fa-pose-matrix" data-pose-matrix></div>
      </div>
    </div>
  </div>
  <div class="fa-pose-json-bar">
    <div><strong>FiberArt 剪贴板 JSON</strong><code>[x, y, z, i, j, k, w]</code>：<code data-pose-json></code></div>
    <button type="button" class="fa-pose-copy" data-pose-copy>复制 JSON</button>
  </div>
  <p class="fa-pose-desc" style="margin-top:.45rem">ABB 四元数 <code>[w, x, y, z]</code>：<code data-pose-abb></code></p>
  <div class="fa-pose-table-wrap">
    <table class="fa-pose-table">
      <thead>
        <tr><th>格式</th><th>旋转约定</th><th>当前等价数值</th></tr>
      </thead>
      <tbody data-pose-compare-body></tbody>
    </table>
  </div>
</div>

<script type="module" src="/scripts/pose-converter-3d.js"></script>

## 六、FiberArt 中的位姿约定

- **内部存储**：位姿在底层统一以 `Eigen::Isometry3d` 保存，切换界面格式仅改变显示与输入方式，不产生精度损失。
- **默认格式**：可通过全局参数 `GUI/DefaultPoseFormat` 指定默认显示格式（缺省为 `EulerIntrinsicXYZ`），支持 `KukaABC`、`FanucWPR`、`MitsubishiABC`、`KawasakiOAT`、`URAngleAxis`、`Quaternion` 及 12 种通用内/外旋欧拉角。
- **剪贴板交换**：位姿控件与标定面板统一使用 7 元素 JSON `[x, y, z, i, j, k, w]`（位置单位为**米**），可直接在不同节点与标定工具间复制粘贴。

相关文档：[空间位姿的变换：4×4 齐次矩阵、左乘与右乘](/blog/posts/fiberart-pose-transformations/) · [位姿与标定进阶文档](/advanced/pose_calibration/) · [TCP 标定](/blog/posts/fiberart-tcp-calibration/) · [工件位姿标定](/blog/posts/fiberart-workpiece-calibration/) · [变位机标定](/blog/posts/fiberart-positioner-axis-calibration/)
