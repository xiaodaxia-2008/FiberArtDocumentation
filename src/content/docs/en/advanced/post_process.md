---
title: Post-processing Customization
description: Guide to built-in and custom FiberArt post-processor templates for generating Siemens G-code, KUKA KRL, and tailored NC programs.
---

FiberArt uses templates to convert trajectories into machine programs. Post-processors are normally selected from the Simulation/PostProcess panel. After generation, verify frames, poses, speeds, and I/O commands in the target controller or an offline simulation environment.

## Built-in and Online Templates

The installer ships with the following built-in templates ready for offline use (optional online versions with the same names are also available in the catalog):

- `CNC`: generates CNC programs with feed-axis output;
- `ToJson`: exports trajectories as JSON data for debugging and data exchange;
- `Siemens840D_XOut`: a Siemens 840D sl CCXOUT multi-tow output example (LuaJIT script, see below).

Additional templates can be installed via **Browse Online** in the simulation panel:

- `KukaKRLLW`: the Layway KUKA KRL post-processor, with layer, line, and generation-progress tracking;
- `KukaKRLXR` and `KukaKRLFS`: generate KUKA KRL output;
- `KukaCNC`: KUKA CNC output template;
- `XDCNC` and `XDAxisCNC`: generate CNC programs with feed-axis output;
- `ToPoses`: exports trajectories as pose data for debugging and data exchange.

## CNC Feed Axis

The `registers.feed_position` waypoint field stores the cumulative feed command in metres for each course. While any channel is restarting, it increases by the TCP path increment multiplied by the restart speed ratio. The position holds when feeding is idle. `CNC` converts it to millimetres on `E2`. `XDCNC` and `XDAxisCNC` output it on `W`. At the start of each course, these templates emit `G92` to define the current physical position as the new coordinate zero.

`XDCNC` and `XDAxisCNC` use `M101` to start the program, `M102` to close it, `M103` to turn heat and blow on, and `M104` to turn them off. The default cut dwell is one second. Match the controller commands and axis assignments to the machine configuration.

## LuaJIT Post-Processors

Besides `.jinja` templates, `.lua` scripts (LuaJIT) are supported. A script runs in its own sandboxed state:

- Globals: `traj_data` (trajectory context JSON), `now` (current time), `version`, and `config` (output configuration table);
- `fa` module: `quat_to_euler`, `quat_to_kuka_abc`, `pose_to_mat`, `norm3`, `bit_and`, `bit_or`, `bit_test`, `format_bin`, and `prompt`;
- Available standard libraries: `base`, `table`, `string`, `math`, and `bit`; `io`, `os`, `package`, `ffi`, and `dofile`/`loadfile`/`load` are unavailable;
- Strict globals are enforced: reading or writing a variable that was not declared with `local` raises an error.

The return value determines the output:

- A string is written to the export path; `config.file_suffix` changes the extension and `config.name` changes the file name;
- A table `{ files = { ["relative path"] = "content", ... }, main_file = "main file", subfolder = "subdirectory" }` generates a multi-file NC program; relative paths must not be absolute and must not contain `..`;
- `nil` after a cancelled `fa.prompt()` cancels the export.

`fa.prompt(title, fields)` opens a parameter dialog in the simulation panel. Each field table supports:

| Key | Meaning |
| --- | --- |
| `key` | Field name in the returned table |
| `label` | Text shown in the dialog |
| `type` | `string`, `int`, `number`, `bool`, or `enum` |
| `default` | Default value |
| `min` / `max` | Numeric range (`int`, `number`) |
| `decimals` | Decimal places (`number`) |
| `options` | Allowed values (`enum`) |

OK returns `{ [key] = value }` and Cancel returns `nil`. The last values entered for the same script are remembered.

`Siemens840D_XOut.lua` is a complete example shipped with the installer. It demonstrates single-file and multi-file output modes, per-ply programs, XOUT R-parameter tables, and multiple restart/cut cycles per tow.

## Custom Templates

Advanced users can copy an existing template and adapt it to the target controller syntax. Templates receive trajectory, robot/positioner degrees of freedom, tool, and program data. They can also use built-in pose-conversion filters to generate KUKA poses, axis-angle values, or other representations.

Manage local scripts in the export area of the **Simulation/PostProcess** panel. See [Simulation and Export](/en/user_guides/simulation/) for installing, using, and removing online versions.

- **Install**: choose a `.jinja`, `.lua`, or `.py` script, copy it into the software post-processor directory, and add it to the combo box; if a script with the same name exists, you are asked to confirm before it is overwritten;
- **Edit**: modify the selected script in the built-in editor; `.jinja` templates come with Jinja syntax highlighting;
- **Delete**: after confirmation, remove the selected script from disk and from the combo box.

At minimum, verify that:

1. The position and pose frames match the machine configuration.
2. The pose format and angle units match the controller requirements.
3. Start, placement, cut, heating, and other I/O commands match the cell signals.
4. Trajectory boundaries, layer numbers, and line numbers are preserved.
5. The generated program has been tested in offline simulation or a controller test environment.

KRL output removes blank lines and redundant whitespace by default and can split output into multiple files when required. Templates can configure the maximum number of lines per file. Never send an unverified program directly to a machine.
