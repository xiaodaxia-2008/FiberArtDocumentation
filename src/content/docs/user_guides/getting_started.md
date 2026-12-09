---
title: 快速上手教程
description: 手把手指导申请 FiberArt 试用授权、安装软件、创建铺丝工程、规划首个铺层并运行运动仿真的快速入门教程。
comments: true
---

## 申请非加密狗授权

在将运行 FiberArt 的 Windows 电脑上前往 [Zen License Hub 授权申请页](https://zen-license-hub.myshawn.com/client/requestLicense/FiberArt) 下载并运行 v2.0.0 授权申请工具，上传生成的 `device-request.json` 并提交申请。审批通过后，非加密狗版本联网启动时会自动获取绑定到该电脑的授权证书。参见[授权申请](/trial/)。

:::note[旧版升级重签]
由于 v0.25.5 更新了授权服务地址与设备 ID 识别机制，若从旧版本升级后提示授权失败，请直接前往 [Zen License Hub 授权申请页](https://zen-license-hub.myshawn.com/client/requestLicense/FiberArt) 使用 v2.0.0 工具重新提交申请以获取新证书，或联系支持邮箱 [fiberart@myshawn.com](mailto:fiberart@myshawn.com)。
:::

## 软件界面基础操作

初次打开软件，显示的界面如下图所示。当前版本的完整工作流请先阅读[当前版本工作流](/user_guides/current_workflow/)；本页的截图主要用于了解基本布局。

![FiberArt Initial Window](/user_guides/images/fiberart_window.png)

### 菜单栏

菜单栏是软件所有功能的入口，单击每个菜单可以下拉打开子菜单。规划器、仿真后处理、标定、碰撞检测、URDF 生成器等功能可以通过*功能*菜单显示或隐藏。

![菜单栏](/user_guides/images/fiberart_function.png)

### 工具栏

工具栏中聚集了一些常用的功能，如打开/保存文件、三维显示视角控制、三维球等。当鼠标悬停在对应图标上时，会出现文字注解。

![工具栏](/user_guides/images/fiberart_toolbar.png)

### 浮动窗口布局

FiberArt软件会把功能类似的交互放置在一个子窗口中，所有的子窗口支持拖动、调整大小等功能，用户可以自由的布局整个软件。

鼠标悬停在不同窗口的交接处，可以拖动窗口大小；鼠标在窗口的标题处单击并按住，可以拖动窗口到不同的停靠区域，用户只需要根据自己的喜好将布局设置一次，下次软件打开会自动恢复该布局。

![窗口布局](/user_guides/images/fiberart_dockwindow_drag_demo.gif)

## 规划及仿真模块

### 操作逻辑

FiberArt软件的轨迹规划及仿真的操作逻辑如下图所示：

```mermaid
flowchart LR
    subgraph 轨迹规划
        direction TB
        A[导入CAD模型] --> B0[选择规划算法] --> B1[设置铺放曲面、边界线、引导线等] --> B[设置设备、铺层参数] --> D[进行规划]
    end

    subgraph 仿真及后处理
        direction TB
        E[导入机器人、导轨、铺丝头、工件等] --> F[调整零件位置，搭建仿真环境]
        F --> G[进行仿真]
        G-->H[选择后处理器] --> I[输出G代码等格式的数控程序]
    end

    n1([开始]) ==> 轨迹规划 ==> 仿真及后处理 ==> n4([结束])
```

### 机翼零件轨迹规划及仿真案例

下面通过一个实际的曲面路径规划及仿真后处理示例来演示软件的相关功能。

<iframe src="//player.bilibili.com/player.html?isOutside=true&aid=114215931157250&bvid=BV1JzokYiEyo&cid=29041493012&p=1&autoplay=0&muted=0" 
scrolling="no" border="0" frameborder="no" framespacing="0" allowfullscreen="true" width="100%" height="400">
</iframe>

:::note[规划参数设置]
在上述过程中，我们仅涉及到必要的设置步骤，其他都采取了默认的参数设置，实际规划中，我们可能需要修改很多参数，比如铺放根数、剪切距离等等，
这些参数可以在 **铺层** 的属性编辑中进行设置，详细的参考[规划参数设置](/user_guides/plan_parameters/)。
:::

## 下一步

恭喜您已经使用 FiberArt 软件完成了一个曲面零件的多层铺丝规划和仿真。
如果您对本案例教程中还有很多疑问，请继续阅读本文档的其余内容。
建议您从[铺层规划参数](/user_guides/plan_parameters/)继续，以了解如何修改铺层参数以达到您期待的轨迹。
也可以直接阅读[当前版本工作流](/user_guides/current_workflow/)，了解设备配置、运动学、标定和程序导出的新流程。
