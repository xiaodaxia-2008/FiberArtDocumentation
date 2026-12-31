---
title: FiberArt 技术分享
description: 自动铺丝与纤维缠绕算法实践、外部铺层导入与工艺工程笔记。
template: splash
---

<div class="fa-page not-content">
  <header class="fa-page-hero">
    <div class="fa-eyebrow"><span class="fa-eyebrow-dot"></span> INSIGHTS &amp; ENGINEERING</div>
    <h1>技术分享与工程实践</h1>
    <p class="fa-page-lead">记录 FiberArt 在自动铺丝轨迹算法、包络面连接路径规划以及开放数据格式集成上的技术探索与实践经验。</p>
  </header>

  <div class="fa-blog-grid">
    <a class="fa-blog-card" href="/blog/posts/fiberart-positioner-axis-calibration/">
      <div class="fa-blog-meta">
        <span>2026-12-31</span>
        <span class="fa-tag">变位机标定</span>
        <span class="fa-tag">操作指南</span>
      </div>
      <h2>变位机标定原理与 FiberArt 操作说明</h2>
      <p>介绍单轴旋转变位机的旋转轴线、正方向与法兰端面中心标定原理（空间圆拟合），以及 FiberArt 中的一键读取与应用步骤。</p>
      <span class="fa-card-link">阅读全文 <b aria-hidden="true">→</b></span>
    </a>
    <a class="fa-blog-card" href="/blog/posts/fiberart-workpiece-calibration/">
      <div class="fa-blog-meta">
        <span>2026-12-30</span>
        <span class="fa-tag">工件标定</span>
        <span class="fa-tag">操作指南</span>
      </div>
      <h2>工件位姿标定原理与 FiberArt 操作说明</h2>
      <p>介绍基于 SVD 刚体配准（Kabsch 算法）的工件坐标系标定原理、特征点分布要求及 FiberArt 中的具体操作步骤。</p>
      <span class="fa-card-link">阅读全文 <b aria-hidden="true">→</b></span>
    </a>
    <a class="fa-blog-card" href="/blog/posts/fiberart-tcp-calibration/">
      <div class="fa-blog-meta">
        <span>2026-12-30</span>
        <span class="fa-tag">TCP 标定</span>
        <span class="fa-tag">操作指南</span>
      </div>
      <h2>TCP 标定原理与 FiberArt 操作说明</h2>
      <p>介绍固定尖点法（Pivot Calibration）工具中心点标定原理、采样姿态要求及 FiberArt 中的具体操作步骤。</p>
      <span class="fa-card-link">阅读全文 <b aria-hidden="true">→</b></span>
    </a>
    <a class="fa-blog-card" href="/blog/posts/fiberart-import-external-plies/">
      <div class="fa-blog-meta">
        <span>2025-06-26</span>
        <span class="fa-tag">数据集成</span>
        <span class="fa-tag">JSON 铺层</span>
      </div>
      <h2>FiberArt 导入外部计算的铺层</h2>
      <p>介绍 FiberArt 如何通过开放的 JSON 中间格式导出与导入第三方算法生成的铺层数据，打通外部规划与内部仿真、后处理流程。</p>
      <span class="fa-card-link">阅读全文 <b aria-hidden="true">→</b></span>
    </a>
    <a class="fa-blog-card" href="/blog/posts/fiberart-connection-path-calculation/">
      <div class="fa-blog-meta">
        <span>2025-06-05</span>
        <span class="fa-tag">路径算法</span>
        <span class="fa-tag">连接路径</span>
      </div>
      <h2>FiberArt 中的连接路径计算方法</h2>
      <p>探讨相邻铺层连接路径的演进：从圆柱包络面展开最短路径，到任意自定义 Mesh 包络面与自动包络计算思路。</p>
      <span class="fa-card-link">阅读全文 <b aria-hidden="true">→</b></span>
    </a>
  </div>
</div>
