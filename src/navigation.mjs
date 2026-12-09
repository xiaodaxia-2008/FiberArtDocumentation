/** @type {import('@astrojs/starlight/types').StarlightUserConfig['sidebar']} */
export const sidebar = [
  {
    label: '用户手册',
    translations: { en: 'User Manual' },
    items: [
      { label: '手册简介', translations: { en: 'Overview' }, link: '/user_guides/' },
      { label: '当前版本工作流', translations: { en: 'Current Workflow' }, link: '/user_guides/current_workflow/' },
      { label: '快速上手教程', translations: { en: 'Getting Started' }, link: '/user_guides/getting_started/' },
      { label: '规划参数设置', translations: { en: 'Planning Parameters' }, link: '/user_guides/plan_parameters/' },
      { label: '铺层规划器', translations: { en: 'Ply Planner' }, link: '/user_guides/ply_planner/' },
      { label: '回转零件 Course 复制', translations: { en: 'Course Rotation' }, link: '/user_guides/course_rotation/' },
      { label: '纤维缠绕', translations: { en: 'Filament Winding' }, link: '/user_guides/winding/' },
      { label: '仿真', translations: { en: 'Simulation' }, link: '/user_guides/simulation/' },
      { label: '全局参数', translations: { en: 'Global Parameters' }, link: '/user_guides/global_parameters/' },
      {
        label: '节点属性',
        translations: { en: 'Node Properties' },
        items: [
          { label: '铺层', translations: { en: 'Ply' }, link: '/user_guides/node_properties/ply/' },
          { label: '丝束', translations: { en: 'Tow' }, link: '/user_guides/node_properties/tow/' },
        ],
      },
      { label: '更新日志', translations: { en: 'Changelog' }, link: '/user_guides/changelog/' },
    ],
  },
  {
    label: '进阶使用',
    translations: { en: 'Advanced Usage' },
    collapsed: true,
    items: [
      { label: '进阶教程', translations: { en: 'Advanced Tutorials' }, link: '/advanced/' },
      { label: '多轴运动学', translations: { en: 'Kinematics' }, link: '/advanced/kinematics/' },
      { label: '变位机 Lua', translations: { en: 'Positioner Lua' }, link: '/advanced/positioner_lua/' },
      { label: '设备集成', translations: { en: 'Equipment Integration' }, link: '/advanced/equipment_integration/' },
      { label: '位姿与标定', translations: { en: 'Pose Calibration' }, link: '/advanced/pose_calibration/' },
      { label: '后处理', translations: { en: 'Post-processing' }, link: '/advanced/post_process/' },
      { label: '插件开发', translations: { en: 'Plugin Development' }, link: '/advanced/plugin/' },
    ],
  },
];
