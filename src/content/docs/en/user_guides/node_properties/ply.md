---
title: Ply Properties
description: Reference for the FiberArt Ply Properties panel covering parameters, ply shape export, coverage analysis, steering radius, layup angle, and roller deformation.
comments: true
---

Find the ply node you want to modify in the scene tree and double-click to open its property panel. The panel is made of collapsible sections: **Ply Parameters**, **Export Ply Shape**, **Coverage Analysis**, **Steering Radius**, **Layup Angle**, **Roller Deformation**, **Query**, and **Properties**.

## Ply Parameters

The ply parameter editor is embedded directly in the property panel; see [Ply Planning Parameters](/en/user_guides/plan_parameters/) for the complete reference. It includes:

- Link Path Policy and Next Layer Link Path Policy, see [Path Linking Strategy](/en/user_guides/plan_parameters/#link-path-policy);
- Envelope Node, set when a link policy uses the envelope;
- post-processing parameters such as Restart Mode and Pre-Feed Ratio.

Parameters are grouped in collapsible sections and some fields appear only for the relevant options. The context menu offers **Save**, **Reset**, **Import**, **Export**, **ExpandAll**, **CollapseAll**, and **Reset to Inherit**. When the ply belongs to a laminate, gray values are inherited from the laminate and can be restored with **Reset to Inherit** after editing.

## Export Ply Shape

Click `Export As` to export the ply shape to a file. Supported formats are `gltf(*.gltf)`, `ply(*.ply)`, `stl(*.stl)`, and `Step files (*.step)`.

- Unit: The length unit of the exported file, `M` (meters) or `MM` (millimeters). The unit setting is only meaningful when the export format is step.

## Coverage Analysis

Reports how the ply covers the placement area. Click `Analyze` to output:

- Layup Percentage: The percentage of the placement area covered by the ply;
- Gap: The percentage and area (m²) not covered by the ply;
- Overlap: The percentage and area (m²) where tows overlap;
- Area of Surface: The surface area of the placement area (m²);
- Area of Ply: The total area of all tows in the ply (m²);
- Length of Ply: The total length of all tows in the ply (m).

When `show gaps/overlaps` is checked, the analysis also creates a `<ply name>|CoverageDefects` group in the scene tree containing **Gaps** (cyan) and **Overlaps** (red) mesh nodes, so defects can be located in the 3D view. Coverage is computed from course contours and the per-face index, so it supports multi-region and holed placement areas and no longer needs sample points.

## Steering Radius

Analyzes the steering radius of each prepreg tow, which can be displayed in an "x" (cross) style or as a heatmap.

- Step: The sampling interval along the tow path, default 0.03m.
- Highlight Style:
    - Cross: Marks sample points whose steering radius is below the threshold with an "x";
    - Heat Map: Displays the steering radius on the tow path using heatmap colors.
- Cross Threshold: When the cross style is used, sample points with a steering radius below this value are marked (`< threshold m`);
- Heat Map Lower / Heat Map Upper: Steering radius values mapped to the minimum/maximum heatmap colors;
- Click `Compute` to show the minimum steering radius computed over all tows of the ply in the Min Steering Radius field.

## Layup Angle

Analyzes the error between the placement angle of the prepreg tow and the reference angle, which can be displayed in an "x" style or as a heatmap.

- Step: The sampling interval along the tow path, default 0.03m;
- Highlight Style:
    - Cross: Marks sample points whose angle error exceeds the threshold with an "x";
    - Heat Map: Displays the angle error on the tow path using heatmap colors.
- Cross Threshold: When the cross style is used, sample points with an angle error greater than this value are marked (`> threshold °`), default 5°;
- Heat Map Lower / Heat Map Upper: Angle error values mapped to the minimum/maximum heatmap colors;
- Click `Compute` to show the maximum angle deviation computed over all tows of the ply in the Max Angle Derivation field.

## Roller Deformation

Analyzes the deformation produced when the roller contacts the tow during placement, which can be displayed in an "x" style or as a heatmap.

- Step: The sampling interval along the tow path, default 0.03m;
- Highlight Style:
    - Cross: Marks sample points whose deformation exceeds the threshold with an "x";
    - Heat Map: Displays the deformation on the tow path using heatmap colors.
- Cross Threshold: When the cross style is used, sample points with a deformation greater than this value are marked (`> threshold m`), default 0.005m;
- Heat Map Lower / Heat Map Upper: Deformation values mapped to the minimum/maximum heatmap colors;
- Click `Compute` to show the maximum deformation computed over all tows of the ply in the Max Roller Deformation field.

## Query

Click on the ply with the mouse to query the coordinates of the clicked point, as well as the ply, group, and prepreg tow it belongs to, and information such as steering radius and placement angle.

Usage:

1. Click `Pick Point`, then click a point on the ply in the 3D view. The coordinates are shown in the X, Y, and Z fields.
2. Click `Query` and the query result is displayed in the text box below.

## Display

The display properties of a ply node can be edited in the scene-tree property editor:

- Show Tow Mesh: Controls Tow-mesh display for the whole ply. Disable it to keep only centerlines or boundaries and reduce the display cost of large projects. After reopening a project, check that the visibility state matches the intended inspection view.
- Show Path: Whether to display the placement path.
- Show Direction: Whether to display the movement direction of each point on the path.
- Show Orientation: Whether to display the pose coordinate frame of each point on the path.
- Show Command: Whether to display the commands on the path.
- Show Comment: Whether to display the comments on the path.
- Show Simulation Pose: Whether to display the live pose during simulation.
- Show Simulation Path: Whether to record and display the trajectory during simulation.

A ply node also supports the following actions:

- Modify Parameters: Opens the ply's planning parameter editor.
- Copy: Copies the ply together with all its courses and tows.
- Show Left Boundary / Show Right Boundary: Extracts the left/right boundary of the ply as an independent curve node.
