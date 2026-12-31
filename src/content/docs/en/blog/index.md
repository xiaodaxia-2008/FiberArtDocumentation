---
title: FiberArt Technical Insights
description: Engineering notes on automated fiber placement algorithms, linking paths, and open ply data exchange.
template: splash
---

<div class="fa-page not-content">
  <header class="fa-page-hero">
    <div class="fa-eyebrow"><span class="fa-eyebrow-dot"></span> INSIGHTS &amp; ENGINEERING</div>
    <h1>Technical Insights &amp; Engineering Notes</h1>
    <p class="fa-page-lead">Notes on FiberArt trajectory algorithms, envelope-surface linking paths, and open ply data exchange. (Articles are currently published in Chinese.)</p>
  </header>

  <div class="fa-blog-grid">
    <a class="fa-blog-card" href="/blog/posts/fiberart-forward-kinematics/">
      <div class="fa-blog-meta">
        <span>2026-12-31</span>
        <span class="fa-tag">Kinematics</span>
        <span class="fa-tag">DH Parameters</span>
      </div>
      <h2>Robot Forward Kinematics: DH Parameters, 6-Axis Arm &amp; Gantry Machine (中文)</h2>
      <p>Forward kinematics via 4×4 homogeneous matrix multiplication, illustrated with a 6-axis serial robot (standard DH) and a 6-DOF gantry machine (XYZ-ABC).</p>
      <span class="fa-card-link">Read article <b aria-hidden="true">→</b></span>
    </a>
    <a class="fa-blog-card" href="/blog/posts/fiberart-pose-transformations/">
      <div class="fa-blog-meta">
        <span>2026-12-31</span>
        <span class="fa-tag">Transforms</span>
        <span class="fa-tag">Homogeneous Matrix</span>
      </div>
      <h2>3D Pose Transformations: 4×4 Matrices, Left vs. Right Multiplication (中文)</h2>
      <p>4×4 homogeneous transformation matrices, analytical inversion, coordinate frame chains, left (fixed-frame) vs. right (local-frame) multiplication, and robot applications.</p>
      <span class="fa-card-link">Read article <b aria-hidden="true">→</b></span>
    </a>
    <a class="fa-blog-card" href="/blog/posts/fiberart-pose-representations/">
      <div class="fa-blog-meta">
        <span>2026-12-31</span>
        <span class="fa-tag">Pose</span>
        <span class="fa-tag">Euler Angles</span>
      </div>
      <h2>3D Pose Representations and Format Conversions (中文)</h2>
      <p>Overview of 3D translation and rotation representations (rotation matrix, Euler angles, axis-angle, quaternion), conversion relationships, and industrial robot conventions.</p>
      <span class="fa-card-link">Read article <b aria-hidden="true">→</b></span>
    </a>
    <a class="fa-blog-card" href="/blog/posts/fiberart-positioner-axis-calibration/">
      <div class="fa-blog-meta">
        <span>2026-12-31</span>
        <span class="fa-tag">Calibration</span>
        <span class="fa-tag">Positioner</span>
      </div>
      <h2>Positioner Calibration Principle &amp; FiberArt Usage Guide (中文)</h2>
      <p>3D circle fitting principle for single-axis rotary positioner calibration (axis, positive direction, flange face center) and one-click apply workflow in FiberArt.</p>
      <span class="fa-card-link">Read article <b aria-hidden="true">→</b></span>
    </a>
    <a class="fa-blog-card" href="/blog/posts/fiberart-workpiece-calibration/">
      <div class="fa-blog-meta">
        <span>2026-12-30</span>
        <span class="fa-tag">Calibration</span>
        <span class="fa-tag">Workpiece</span>
      </div>
      <h2>Workpiece Pose Calibration Principle &amp; FiberArt Usage Guide (中文)</h2>
      <p>SVD rigid registration (Kabsch algorithm) principle, point distribution requirements, and step-by-step workpiece pose calibration instructions in FiberArt.</p>
      <span class="fa-card-link">Read article <b aria-hidden="true">→</b></span>
    </a>
    <a class="fa-blog-card" href="/blog/posts/fiberart-tcp-calibration/">
      <div class="fa-blog-meta">
        <span>2026-12-30</span>
        <span class="fa-tag">Calibration</span>
        <span class="fa-tag">TCP</span>
      </div>
      <h2>TCP Calibration Principle &amp; FiberArt Usage Guide (中文)</h2>
      <p>Pivot calibration principle, pose sampling requirements, and step-by-step TCP calibration instructions in FiberArt.</p>
      <span class="fa-card-link">Read article <b aria-hidden="true">→</b></span>
    </a>
    <a class="fa-blog-card" href="/blog/posts/fiberart-import-external-plies/">
      <div class="fa-blog-meta">
        <span>2025-06-26</span>
        <span class="fa-tag">Integration</span>
        <span class="fa-tag">JSON Ply</span>
      </div>
      <h2>Importing Externally Computed Plies into FiberArt (中文)</h2>
      <p>How FiberArt uses an open JSON intermediate format to import and export third-party ply trajectories for simulation and post-processing.</p>
      <span class="fa-card-link">Read article <b aria-hidden="true">→</b></span>
    </a>
    <a class="fa-blog-card" href="/blog/posts/fiberart-connection-path-calculation/">
      <div class="fa-blog-meta">
        <span>2025-06-05</span>
        <span class="fa-tag">Algorithms</span>
        <span class="fa-tag">Linking Path</span>
      </div>
      <h2>Connection Path Calculation in FiberArt (中文)</h2>
      <p>Exploring linking-path generation between adjacent plies—from cylindrical envelope unfolding to arbitrary mesh safety surfaces.</p>
      <span class="fa-card-link">Read article <b aria-hidden="true">→</b></span>
    </a>
  </div>
</div>
