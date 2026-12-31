---
title: Current Workflow
description: Complete FiberArt workflow from CAD and equipment import through ply planning, quality inspection, multi-axis simulation, and NC export.
comments: true
---

This page describes the FiberArt v0.26.0 interface and workflow. The main process is to prepare geometry and equipment, create or plan plies, inspect the result, configure the motion system, simulate, and export a machine program.

## 1. Create a Project and Import Models

1. Use **File > Open** to open a project or file. In the open-file dialog, choose a file-type filter such as **CADPart**, **CADAssembly**, **CADOneShape**, **SurfaceMesh**, **Model**, **Scene**, or **Node**; you can also choose **All** and let FiberArt select the factory from the file extension. Use **Save** or **Save As** to save the project. You can also start from the blank scene shown at startup and add nodes.
2. Open STEP/IGES, mesh, scene-node, and other plugin-supported data through **File > Open**. Open **File > Import > Component Library** to load equipment components: filter by **Type** (robot, track, positioner, etc.) and **Brand**, search by **Name**, or click **Update** to fetch the latest component catalog from the cloud; the table shows the component model, brand, payload, reach, and installation status. Double-click a row or click **Open** to load the selected component.
3. On Windows, CATIA files can be opened directly: choose the **CATIA** filter in the open dialog or select a `.CATPart` / `.CATProduct` file. FiberArt calls the local CATIA through COM (a running instance is reused, otherwise CATIA starts silently in the background), exports the document to a temporary STEP file, and imports it. If a node with the same name already exists in the scene tree, you are asked to **Replace** it, **Keep Both**, or cancel the import. CATIA must be installed and runnable on the machine.
4. When opening equipment models (robot, tool, track, positioner), FiberArt preserves the model's original pose and tries to attach it automatically: robots are attached under an existing track and tools under an existing robot. The attachment order does not affect the final assembly result.
5. Select a node in the scene tree and double-click it to open the property editor. Right-click a node to see its available actions.
6. For CAD surfaces used in placement calculations, verify units, orientation, and tessellation settings. Convert a surface to a mesh when required by the operation.

To create a coordinate frame, choose **Model > Frame** to add a default frame node directly, without an extra confirmation dialog.

Projects save the complete scene. Individual nodes can be exported for reuse in another project.

## 2. Plan a Ply

Open **PlyPlanner** from **Functions**. Its main inputs are the layup surface, placement-area boundaries, optional guide curves, a reference point, a seam, and the ply/laminate nodes.

The available planning methods are `FixedAngle`, `Natural`, `Parallel`, `Slicing`, `FixedAngle_Parallel`, and `Natural_Parallel`. The `Variable` option makes the layup angle vary along the reference curve; enable it and enter a variable-angle function.

Typical steps:

1. Select or create a laminate and ply.
2. Set the layup surface, reference point, boundaries, guide curves, and seam.
3. Choose a planning method and layup angle, enabling variable angle when needed.
4. Click **New Planner** to initialize the planner.
5. Use the right/left compute buttons to generate courses, or use the step buttons to inspect one course at a time.
6. Check reference curves, courses, tows, and errors in the scene tree, 3D view, and Log panel.
7. Use **Modify Ply Params** to change parameters and recompute.

To plan several plies at once, or to import a CATIA CPD stacking sequence, use **Batch Plan...** in the planner or **Plugins > Batch Ply Planner**; see [Ply Planner](/en/user_guides/ply_planner/).

For axisymmetric bodies of revolution such as pressure vessels, the **Functions > Filament Winding** panel provides an alternative winding workflow. See [Filament Winding](/en/user_guides/winding/).

Boundaries must be closed curves or closed topological boundaries. Guide curves can override the initial reference curve. After planning, use the ply property editor for coverage, steering-radius, placement-angle, roller-deformation, and point queries.

## 3. Inspect and Edit Plies

Ply nodes control display for the complete set of tows, including centerlines, boundaries, and Tow meshes. Tow nodes can be edited individually, including display and start/end points.

After manual edits, check for short, broken, or overlapping tows, valid steering radii, placement-angle errors, course boundaries, and the gap between adjacent courses.

## 4. Configure the Motion System

Prepare the robot, tool, track, positioner, and workpiece in the scene. Verify parent-child transforms, base frames, flange frames, TCP, and collision geometry. The current release provides URDF generator panels for positioners, tracks, and tools, as well as general model and URDF export.

Use **TCP Calibration**, **Positioner Calibration**, and **Workpiece Pose Calibration** as needed for tool, positioner, and workpiece calibration. See [Poses and Calibration](/en/advanced/pose_calibration/) for pose formats, clipboard transfer, and links to the detailed calibration guides.

## 5. Simulate and Export

Open **Simulation/PostProcess** from **Functions**:

1. Create/select a simulation group and verify its track, robot, positioner and tool references.
2. Add trajectory nodes or use **Auto Select** to select them from the scene tree.
3. Choose a kinematic algorithm and track/positioner strategies, then click **Apply**. Use **Apply to All** to apply settings to all selected trajectories.
4. Set the simulation speed. The playback button changes between **Start simulation**, **Pause simulation**, and **Resume simulation**. Click the separate **Stop simulation** button to end playback.
5. Select a post-processing script, export path, and reference node. To add a post-processor, use **Browse Online** for a compatible version or click **Install** to select a local file.
6. Click **Export** and validate the program in the target controller or offline simulator.

Exported waypoints include trajectory-boundary markers. Post-processing templates can use them to distinguish courses or path segments. See [Post-processing Customization](/en/advanced/post_process/) for template details.

## 6. Equipment and Geometry Checks

- **Collision Detect** checks interference between robots, tools, workpieces, and equipment.
- **Convex Decomposition** generates convex parts for supported models to improve collision or physics calculations.
- **Positioner/Track/Tool URDF Generator** creates reusable equipment nodes from visual and collision geometry.
- **Measure** measures geometry in the 3D view.

When an operation fails, inspect the **Log** panel first and verify node types, units, frames, and geometry inputs.

## Related Pages

- [Quick Start](/en/user_guides/getting_started/)
- [Ply Planner](/en/user_guides/ply_planner/)
- [Filament Winding](/en/user_guides/winding/)
- [Ply Planning Parameters](/en/user_guides/plan_parameters/)
- [Simulation](/en/user_guides/simulation/)
- [Poses and Calibration](/en/advanced/pose_calibration/)
- [Post-processing Customization](/en/advanced/post_process/)

## Recent workflow additions

- Use [course rotation](/en/user_guides/course_rotation/) to generate courses around rotational parts.
- Use [Batch Ply Planning](/en/user_guides/ply_planner/) for multi-ply stacks or CATIA CPD stacking data.
- Select a configured simulation group for simulation; use its properties for joint/TCP jogging and saved reference frames. See [Simulation](/en/user_guides/simulation/).
- For end-pole angle flips, see [Lua positioner control](/en/advanced/positioner_lua/).
- Lua post-processors such as the Siemens 840D XOUT example can ask for parameters during export with `fa.prompt`; see [Post-processing Customization](/en/advanced/post_process/).
- See [Equipment and controller integration](/en/advanced/equipment_integration/) for model editing, machine export and telemetry.

## Scene tree and remote controllers

- Use Model > Create Surface to create a cylindrical, conical, or spherical surface. The scene tree uses the corresponding surface icon. Cylinder and cone icons show open rims.
- Use Explode on an OCC shape to expose its immediate subshapes in the scene tree. Right-click the original node and choose Restore Exploded Shape to fold the subtree back into the original shape. Undo restores the exploded nodes.
- Select two or more OCC shape nodes, right-click a selected node, and choose Merge Topo Shapes to create a compound that preserves their positions. The merge can be undone.
- Open the KUKA Remote Controller or CNC Digital Twin from Functions > Remote Controllers.
