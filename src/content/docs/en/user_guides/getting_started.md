---
title: Quick Start Tutorial
description: Step-by-step guide to requesting a FiberArt trial license, installing the software, creating a project, planning your first ply, and running simulation.
comments: true
---

## Apply for a Software License

On the Windows computer where FiberArt will be used, open the [Zen License Hub FiberArt Application](https://zen-license-hub.myshawn.com/client/requestLicense/FiberArt) page, download and run the v2.0.0 license application tool, and upload the generated `device-request.json` file. After approval, the software-licensed edition downloads a certificate bound to that computer at startup when connected to the internet. See [License Application](/en/trial/).

:::note[Re-applying after upgrading from older versions]
Because v0.25.5 updated the license server and device ID binding, if authorization fails after upgrading from an earlier release, please go directly to the [Zen License Hub FiberArt Application](https://zen-license-hub.myshawn.com/client/requestLicense/FiberArt) page to re-apply using the v2.0.0 tool, or contact [fiberart@myshawn.com](mailto:fiberart@myshawn.com).
:::

## Software Interface Basic Operations

When you first open the software, the interface shown below will appear. Read the [Current Workflow](/en/user_guides/current_workflow/) first for the complete current-version process; the screenshots on this page mainly explain the basic layout.

![FiberArt Initial Window](/user_guides/images/fiberart_window.png)

### Menu Bar

The menu bar is the entry point for all software functions. Clicking each menu item opens a submenu. The planner, simulation/post-process, calibration, collision detection, and URDF generator panels can be shown or hidden from *Functions*.

![Menu Bar](/user_guides/images/fiberart_function.png)

### Toolbar

The toolbar gathers commonly used functions, such as opening/saving files, 3D display view control, 3D gizmos, etc. Text tooltips appear when hovering the mouse over the corresponding icons.

![Toolbar](/user_guides/images/fiberart_toolbar.png)

### Floating Window Layout

FiberArt places interactions with similar functions into sub-windows. All sub-windows support dragging and resizing, allowing users to freely arrange the entire software layout.

Hovering the mouse over the boundary between different windows allows you to drag and resize them. Clicking and holding the title bar of a window allows you to drag it to different docking areas. Users only need to set the layout once according to their preference, and the software will automatically restore it the next time it opens.

![Window Layout](/user_guides/images/fiberart_dockwindow_drag_demo.gif)

## Planning and Simulation Modules

### Operational Logic

The operational logic for trajectory planning and simulation in FiberArt is shown in the following diagram:

```mermaid
flowchart LR
    subgraph Trajectory Planning
        direction TB
        A[Import CAD Model] --> B0[Select Planning Algorithm] --> B1[Set Placement Surface, Boundaries, Guide Curves, etc.] --> B[Set Equipment & Ply Parameters] --> D[Execute Planning]
    end

    subgraph Simulation & Post-processing
        direction TB
        E[Import Robot, Tracks, Placement Head, Workpiece, etc.] --> F[Adjust Part Positions, Build Simulation Environment]
        F --> G[Execute Simulation]
        G-->H[Select Post-processor] --> I[Output NC Programs like G-code]
    end

    n1([Start]) ==> Trajectory Planning ==> Simulation & Post-processing ==> n4([End])
```

### Trajectory Planning and Simulation Case for Wing Part

The following example demonstrates the software's relevant functions through a real curved surface path planning and simulation post-processing example.

<iframe src="//player.bilibili.com/player.html?isOutside=true&aid=114215931157250&bvid=BV1JzokYiEyo&cid=29041493012&p=1&autoplay=0&muted=0" 
scrolling="no" border="0" frameborder="no" framespacing="0" allowfullscreen="true" width="100%" height="400">
</iframe>

:::note[Planning Parameter Settings]
In the above process, we only involved the necessary setup steps, while others took default settings. In actual planning, we may need to modify many parameters, such as the number of tows, cutting distance, etc.
These parameters can be set in the **Ply** attribute editor. For details, refer to [Planning Parameter Settings](/en/user_guides/plan_parameters/).
:::

## Next Steps

Congratulations on completing a multi-layer fiber placement planning and simulation for a curved part using FiberArt.
If you still have questions about this case tutorial, please continue reading the rest of this documentation.
We suggest you proceed from [Ply Planning Parameters](/en/user_guides/plan_parameters/) to learn how to modify ply parameters to achieve the trajectories you expect.
You can also read the [Current Workflow](/en/user_guides/current_workflow/) for the updated equipment, kinematics, calibration, and export process.
