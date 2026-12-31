---
title: Equipment and controller integration
description: Guide to FiberArt multi-axis AFP equipment assembly, controller integration, and workcell workflows.
---

This page covers equipment and controller integration workflows and is updated for v0.26.0.

## Equipment model editing

The unified tree-based URDF editor handles robots, tracks, positioners and tools. Import an existing URDF, edit joint origins, axes, current values, limits and link geometry, then apply/reload. Continuous rotary joints can be configured as unlimited continuous joints, and pending edits can be cancelled without writing them back to the model. The model-level base pose defines installation. Choose OPW or the appropriate gantry axis-count solver for the actual robot, then verify axis directions and TCP. The OPW diagram helps inspect dimensions and directions.

When a robot model is updated, existing attachments are preserved, simulation-group robot references are retargeted to the new model, and the original robot name is kept; the URDF editor closes after a successful update.

Visual and collision geometry are configured separately; mesh export can be enabled separately for each. Supply collision geometry where collision checking is required.

## Machine configuration export

Right-click a simulation group and choose **Export Configuration** to write a `.zmachine` package containing kinematics, installations and frames. Export is lightweight by default and excludes meshes. A robot below a track uses the track flange as its installation parent; user frames below a track or positioner retain moving-parent relationships. Do not bake the current external-axis value into the installation again.

Check axis addresses, limits, base/TCP and frame tables in the receiving controller configuration tool. Exporting a file does not send it to a controller.

## CNC digital twin

Open the CNC digital twin panel and select an idle simulation group. **Data source** has two options:

1. **WebSocket gateway**: enter the controller **Gateway WebSocket address** (`ws://` or `wss://`) and click **Connect**;
2. **Lua driver (saved on group)**: pick a built-in template (Modbus TCP, HTTP JSON, TCP text, TCP binary, etc.), edit the script inline or click **Pop out**, set the **Poll interval**, then click **Test once** to verify connectivity and discover source axes. **Insert template** writes the template back into the editor.

After connecting or testing to obtain axis metadata, choose a **Source axis** for each **Model joint** in the mapping table, adjust **Scale** and **Offset** if needed, then click **Start synchronization**; **Stop synchronization** ends it and **Save configuration** writes the settings to the simulation group. Each simulation group can use and store its own Lua driver script. Fixed joints are not mapped, a source axis may be mapped only once, and unmapped joints keep their current positions.

Model positions use metres and radians. Source units may be `mm`, `m`, `deg`, or `rad`, and the conversion is `model position = converted feedback × scale + offset`; a scale of `-1` reverses the axis and offsets use metres or radians. Feedback beyond joint limits is shown as received without clamping.

A Lua driver runs in a sandboxed LuaJIT state: `io`, `os`, `package`, and `ffi` are unavailable and a per-call instruction limit is enforced. The script must define `poll()`, and may define `connect()` / `disconnect()`; `poll()` returns `{ connected = true, axes = { { name, unit, position }, ... } }`, or `joints = { ["Model joint"] = value }` to drive model joints directly in metres or radians. Built-in helpers include `twin.http`, `twin.tcp`, `twin.modbus`, `twin.json`, `twin.bin`, `twin.log`, and `twin.sleep_ms(ms)`.

Configuration (including the Lua script) is stored on the simulation group; save the scene to preserve it. While one group synchronizes, other groups sharing its devices are marked busy, and playback and manual joint control respect that occupancy. Controller disconnection, telemetry older than one second, changed remote axes, or a document switch stops synchronization and keeps the last valid position. This panel mirrors feedback into the model; it does not issue motion commands.

## Postprocessing integration

Postprocessors include `.jinja` templates and `.lua` LuaJIT scripts (plus `.py` when Python support is enabled), including Inovance scanner-camera and Nabote robot outputs. The local postprocessor MCP service allows external tools to reuse the panel's export context, including its simulation group, trajectories, reference node and output path. These inputs must still be configured. See [Postprocessing](/en/advanced/post_process/).
