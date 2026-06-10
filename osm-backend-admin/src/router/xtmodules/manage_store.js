import Layout from '@/layout'
import emptyRouterView from '@/layout/emptyRouterView'

import {
  makeSubPage
} from '../tool'

const storeRouter = {
  path: '/storeManage',
  component: Layout,
  name: 'storeManage',
  meta: {
    title: '门店管理',
    icon: 'home',
    breadcrumb: true,
    roles: ['storeManage']
  },
  redirect: 'noRedirect',
  children: [
    {
      path: '/storeManage/storeReport',
      name: 'storeManage_storeReport',
      component: emptyRouterView,
      meta: {
        title: '门店报表',
        roles: ['storeReport']
      },
      redirect: '/storeManage/storeReport/index',
      children: [
        makeSubPage('storeManage/storeReport/index', '门店报表', false),
      ]
    },
    {
      path: '/storeManage/storeQrCode',
      name: 'storeManage_storeQrCode',
      component: emptyRouterView,
      meta: {
        title: '门店二维码',
        roles: ['storeQrCode']
      },
      redirect: '/storeManage/storeQrCode/index',
      children: [
        makeSubPage('storeManage/storeQrCode/index', '门店二维码', false),
      ]
    },
    {
      path: '/storeManage/shoppingGuideReport',
      name: 'storeManage_shoppingGuideReport',
      component: emptyRouterView,
      meta: {
        title: '导购报表',
        roles: ['shoppingGuideReport']
      },
      redirect: '/storeManage/shoppingGuideReport/index',
      children: [
        makeSubPage('storeManage/shoppingGuideReport/index', '导购报表', false),
      ]
    },
    {
      path: '/storeManage/writeOffManage',
      name: 'storeManage_writeOffManage',
      component: emptyRouterView,
      meta: {
        title: '导购基础奖励',
        roles: ['writeOffManage']
      },
      redirect: '/storeManage/writeOffManage/index',
      children: [
        makeSubPage('storeManage/writeOffManage/index', '导购基础奖励', false),
        makeSubPage('storeManage/writeOffManage/addReward', '新增基础奖励', true, null, '/:id'),
        makeSubPage('storeManage/writeOffManage/taskRecord', '任务完成记录', true, null, '/:id'),
      ]
    },
    {
      path: '/storeManage/storeSort',
      name: 'storeManage_storeSort',
      component: emptyRouterView,
      meta: {
        title: '部门架构',
        roles: ['storeSort']
      },
      redirect: '/storeManage/storeSort/index',
      children: [
        makeSubPage('storeManage/storeSort/index', '部门架构', false),
      ]
    },
    {
      path: '/storeManage/roleManage',
      name: 'storeManage_roleManage',
      component: emptyRouterView,
      meta: {
        title: '角色管理',
        roles: ['storeManage_roleManage']
      },
      redirect: '/storeManage/roleManage/index',
      children: [
        makeSubPage('storeManage/roleManage/index', '角色管理', false),
        makeSubPage('storeManage/roleManage/memberList', '人员列表', true)
      ]
    },
    {
      path: '/storeManage/userstoreroleConfig',
      name: 'storeManage_userstoreroleConfig',
      component: emptyRouterView,
      meta: {
        title: '角色关联管理',
        roles: ['userstoreroleConfig']
      },
      redirect: '/storeManage/userstoreroleConfig/index',
      children: [
        makeSubPage('storeManage/userstoreroleConfig/index', '角色关联管理', false),
        makeSubPage('storeManage/userstoreroleAgentsConfig/index', '省份角色与代理商关联', false),
      ]
    },
    {
      path: '/storeManage/defaultUserstoreroleConfig',
      name: 'storeManage_defaultUserstoreroleConfig',
      component: emptyRouterView,
      meta: {
        title: '默认角色查询',
        roles: ['defaultUserstoreroleConfig']
      },
      redirect: '/storeManage/defaultUserstoreroleConfig/index',
      children: [
        makeSubPage('storeManage/defaultUserstoreroleConfig/index', '默认角色', false),
      ]
    },
    {
      path: '/storeManage/locationReport',
      name: 'storeManage_locationReport',
      component: emptyRouterView,
      meta: {
        title: '门店上报管理',
        icon: 'el-icon-position',
        roles: ['locationReport']
      },
      redirect: '/storeManage/locationReport/index',
      children: [
        makeSubPage('storeManage/locationReport/index', '门店上报管理', false),
      ]
    },
    {
      path: '/storeManage/baShare',
      name: 'storeManage_baShare',
      component: emptyRouterView,
      meta: {
        title: 'BA分享转化率',
        roles: ['baShare']
      },
      redirect: '/storeManage/baShare/index',
      children: [
        makeSubPage('storeManage/baShare/index', 'BA分享转化率', false),
      ]
    },
    {
      path: '/storeManage/manageOA',
      name: 'storeManage_manageOA',
      component: emptyRouterView,
      meta: {
        title: '管理通',
        roles: ['manageOA']
      },
      redirect: '/storeManage/manageOA/index',
      children: [
        makeSubPage('storeManage/manageOA/data', '时间线', false),
        makeSubPage('storeManage/manageOA/index', '管理通', false),
      ]
    },
    {
      path: '/storeManage/storeTransfer',
      name: 'storeManage_storeTransfer',
      component: emptyRouterView,
      meta: {
        title: '门店转移',
        roles: ['storeTransfer']
      },
      redirect: '/storeManage/storeTransfer/index',
      children: [
        makeSubPage('storeManage/storeTransfer/index', '门店转移', false),
        makeSubPage('storeManage/storeTransfer/create', '创建转移任务', true),
        makeSubPage('storeManage/storeTransfer/detail', '转移任务详情', true, null, '/:id'),
      ]
    },
    {
      path: '/storeManage/areaData',
      name: 'storeManage_areaData',
      component: emptyRouterView,
      meta: {
        title: '省市区维护',
        roles: ['areaData']
      },
      redirect: '/storeManage/areaData/index',
      children: [
        makeSubPage('storeManage/areaData/index', '省市区维护', false),
      ]
    },
    // makeSubPage('storeManage/storeReport/index', '门店报表', false, {
    //   roles: ['storeReport']
    // }),
    // makeSubPage('storeManage/shoppingGuideReport/index', '导购报表', false, {
    //   roles: ['shoppingGuideReport']
    // }),
  ]
}

export default storeRouter
