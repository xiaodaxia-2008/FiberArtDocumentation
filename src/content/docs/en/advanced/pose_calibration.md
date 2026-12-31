---
title: Poses and Calibration
description: Guide to pose formats, workpiece frame registration, and AFP head TCP calibration in FiberArt.
---

## Editing Poses

When editing a pose, robot properties, or TCP calibration data, choose the rotation representation from the **Format** list. The available formats are:

- Euler angles: intrinsic or extrinsic XYZ, XZY, YXZ, YZX, ZXY, and ZYX sequences;
- Robot-specific formats: `KukaABC`, `KawasakiOAT`, `MitsubishiABC`, and `FanucWPR`;
- `URAngleAxis` axis-angle representation;
- `Quaternion`, with components ordered as `I, J, K, W`.

Euler angles, robot-specific formats, and axis-angle values use degrees. Quaternions have no angle unit. Switching formats preserves the current pose and redisplays its rotation components.

**Copy** places the pose JSON on the clipboard. **Paste** restores a seven-element pose from the clipboard, which must contain valid pose JSON with position and rotation data.

## Default Pose Format

The default pose format is `EulerIntrinsicXYZ`. To use one representation consistently, set `GUI/DefaultPoseFormat` in the global parameters to one of the format names listed above. Workpiece pose calibration uses this setting when displaying its rotation result. An unset or invalid value falls back to `EulerIntrinsicXYZ`.

## Calibration Tools

FiberArt provides three calibration tools under **Functions → Calibration**. For detailed mathematical principles, sampling requirements, step-by-step instructions, and troubleshooting, refer to the following technical sharing articles (currently in Chinese):

- [TCP Calibration Principle & FiberArt Usage Guide (中文)](/blog/posts/fiberart-tcp-calibration/): Pivot calibration for tool-center-point translation in the flange frame, with one-click world-frame flange pose reading and a modal pose editor table.
- [Positioner Calibration Principle & FiberArt Usage Guide (中文)](/blog/posts/fiberart-positioner-axis-calibration/): 3D circle fitting and flange-face projection for single-axis rotary positioners (rotation axis, positive direction, and flange face center), with one-click sampling and apply-to-positioner support.
- [Workpiece Pose Calibration Principle & FiberArt Usage Guide (中文)](/blog/posts/fiberart-workpiece-calibration/): SVD rigid registration (Kabsch algorithm) for workpiece frame calibration, with global length unit conversion and one-click TCP world position reading.
