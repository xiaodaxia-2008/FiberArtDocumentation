---
title: Simulation
description: Guide to the FiberArt Simulation and PostProcess panel for motion-system setup, inverse kinematics, dynamic playback, and NC program export.
comments: true
---

Open **Simulation/PostProcess** from **Functions** on the main menu. The panel is scrollable and contains a motion-system section, a trajectory-node list, and two tabs: **Simulation and Export** and **Kinematics Setting**.

## Simulation Group

The current panel selects a **Simulation Group**, rather than individual device selectors. Select the equipment nodes in the scene tree and use **Create Simulation Group** in their context menu. Inspect the group's robot, track, positioner and tool references in its properties. Set a group as the default when it should be used for trajectories without an explicit group.

The robot must be mounted below its track, the tool below its robot, and the workpiece below the positioner for coordinated positioner motion. Save the scene to retain the group configuration. Track and positioner settings are available only when those devices exist.

## Trajectory Nodes

The trajectory-node list is below the motion-system section:

- **Add Traj Node**: add the currently selected trajectory node from the scene tree;
- **Delete Traj Node**: remove the current list item;
- **Clear**: clear the trajectory-node list;
- **Auto Select**: automatically select an available simulation group and trajectory node from the scene tree.

The list can contain multiple trajectory nodes, with one current selection; drag items to reorder them. Selecting an item displays that trajectory and loads its saved kinematics parameters; sibling trajectories are hidden when the current item changes. At least one valid trajectory node is required before simulation or export.

## Simulation and Export

### Simulation Controls

In the **Simulation and Export** tab:

- **Speed**: simulation speed ratio from 1% to 2000%, with a default of 100%;
- **Default**: restore 100% speed;
- **Max**: set the speed to 2000%;
- The playback button changes between **Start simulation**, **Pause simulation**, and **Resume simulation**. A separate **Stop simulation** button ends playback. The progress bar shows simulation progress.

Click **Start simulation** to calculate the trajectories using your devices and kinematics settings and then play them back. During multi-trajectory playback, visibility protection applies specifically to winding nodes in active playback display mode (and their protected subtrees), preserving their progressive display without being hidden by trajectory selection changes or mutating their persistent visibility properties; ordinary trajectories still follow selection and playback visibility changes. On normal completion, a final ordinary trajectory is shown, whereas a final winding node restores its persistent static display settings. The log records calculation, playback start, pause, resume, completion, or stop. If playback fails to start, check the log for configuration or solver errors.

### Post-processing and Export

The export area on the same tab contains:

- **Post Script**: select an installed `.jinja` template, `.lua` LuaJIT script, or `.py` post-processing script (when the build enables Python);
- **Browse Online** opens the catalog with post-processor names, versions, and supported FiberArt versions. The source selector switches between **Gitee (China)** and **GitHub (Global)**; the catalog comes from the selected source and script downloads fall back to the other one. Entries include `.jinja` templates and `.lua` scripts; builds without the Python runtime no longer list `.py` entries, and installed ones are marked incompatible but can still be removed. Select a compatible entry and click **Install**, then click **Use** to select that version in the panel. The catalog marks incompatible entries. Use **Remove** in the catalog to uninstall an online version.
- **Install**: choose a `.jinja`, `.lua`, or `.py` post-processing script, copy it into the software post-processor directory, and add it to the combo box; if a script with the same name already exists, you are asked to confirm before it is overwritten;
- **Edit**: open the selected local post-processing script in an editing dialog and modify it directly; `.jinja` templates support Jinja syntax highlighting for easier authoring and review;
- **Delete**: delete the selected local post-processing script; after confirmation the file is removed from disk and from the combo box;
- **Export Path**: enter the program output path, or click **Select** to open a save-file dialog; changing the post script or trajectory list updates the default filename from the trajectory names and script suffix;
- **Reference**: set the coordinate frame used by the exported program. It defaults to the scene root and therefore the world frame;
- **Reset**: restore the world reference frame;
- **Select**: set the currently selected scene-tree node as the reference node;
- **Export**: solve the kinematics for the trajectories in the list and invoke the selected post-processor.

During export, waypoint poses are transformed into the reference-node frame. If a robot has a TCP, the TCP information is included in the export data. The first and last waypoints of each trajectory receive trajectory-start and trajectory-end markers so templates can identify trajectory segments. Verify the devices, trajectories, reference node, post script, and export path before exporting.

### Lua Post-Processors

The Post Script combo box also accepts `.lua` scripts (LuaJIT). A script runs in a sandbox and may return a single string for one file, or `{ files = { [relative path] = content }, main_file = "...", subfolder = "..." }` for a multi-file program.

A script can call `fa.prompt(title, fields)` to open a parameter dialog during export. Fields support string, integer, number, boolean, and enum types with defaults, ranges, decimal places, and enum options; the dialog remembers the last values entered for the same script. Cancelling makes the script receive `nil`; if the script then returns `nil`, the export is cancelled.

The bundled `Siemens840D_XOut.lua` demonstrates parameter prompts and multi-file Siemens 840D sl CCXOUT output. The script API, field definitions, and output contract are described in [Post-processing](/en/advanced/post_process/).

## Kinematics Setting

In the **Kinematics Setting** tab, choose a **Kinematic Algorithm**:

- **OptimizationBased**: use an optimization model to calculate the track, robot, and positioner motion together;
- **RuleBased**: calculate external-axis positions from the track and positioner rules, then solve the robot joints.

Click **Apply** to save the current settings to the current trajectory. Click **Apply to All** to save them to every trajectory in the list. Switching trajectories loads that trajectory's own kinematics parameters.

### Track

After a track is selected, the **Track** tab becomes available. Under the rule-based algorithm, its strategies are:

- **BaseShift**: calculate track positions from the start and end base shifts;
- **Fixed**: use a fixed position;
- **AutoFixed**: calculate a fixed position automatically;
- **ConstantDistance**: keep a fixed base-to-target distance;
- **ConstantDistanceLinearInterpolation**: satisfy the distance at the endpoints and interpolate linearly between them;
- **CustomFunction**: click **Click to Edit** to edit a custom function for calculating track positions.

Depending on the strategy, the enabled fields are **Fixed Position**, **Start Base Shift**, **End Base Shift**, **Base To Target**, or **Custom Function**. Fields that do not apply to the selected strategy are disabled.

### Positioner

After a positioner is selected, the **Positioner** tab becomes available. Under the rule-based algorithm, its strategies are:

- **Align**: align the weighted surface-normal/radial direction with the reference direction about the positioner axis;
- **AlignLinearInterpolation**: solve alignment at the start and end of a course and linearly interpolate intermediate points;
- **AlignCubicInterpolation**: solve alignment at the start and end of a course and use cubic interpolation for intermediate points;
- **Fixed**: use a fixed position;
- **AutoFixed**: automatically calculate a suitable fixed position for the current trajectory.

The tab contains **Fixed Position**, **Start Direction**, **End Direction**, and **Normal Weight**. **Fixed Position** is enabled for **Fixed**; the direction and normal-weight fields are enabled for the other strategies.

See [Multi-axis Linkage System Kinematics Settings](/en/advanced/kinematics/) for the strategy details.

## Recommended Order

1. Prepare the equipment, simulation group, and trajectory nodes in the scene tree.
2. Select the configured **Simulation Group**, or click **Auto Select**.
3. Add the trajectories to the trajectory-node list.
4. Choose the algorithm and strategies in **Kinematics Setting**, then click **Apply** or **Apply to All**.
5. Set the speed in **Simulation and Export** and click **Start simulation** to inspect the motion.
6. Select the post script, export path, and reference node, then click **Export**.
7. Validate frames, poses, joint limits, speeds, and I/O commands in offline simulation or a controller test environment.

## Custom positioner angles

Select **RuleBased → Positioner → CustomFunction**, then **Edit Custom Function**. Click **Apply** to save the script to the current trajectory. This disables the alignment/fixed-angle fields. See [Lua positioner control](/en/advanced/positioner_lua/) for units, callback inputs and rounded-end transitions.

## Joint and Cartesian jogging

Open the simulation group's properties to jog joints or TCP pose. Pose display reference and the **Base/Tool** jogging reference serve different purposes. Available pose references include world, robot base, tool, track flange, positioner flange/TIP and added Frame nodes. User frames may follow a track or positioner, but cannot be mounted under the robot. The ordered user-frame list and selection are saved with the scene.

When jogging external axes, **Keep Robot TCP Pose During External Axis Jog** requests robot compensation. Stop simulation before teaching or positioning. Continuous joints retain multi-turn values rather than being normalized to a single revolution. With **Prefer waypoint joints**, valid taught joints take priority before the normal solver fallback.
