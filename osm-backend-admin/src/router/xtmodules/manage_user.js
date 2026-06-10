import Layout from '@/layout'
import emptyRouterView from '@/layout/emptyRouterView'
import {
  makeSubPage
} from '../tool'

const userRouter = {
  path: '/users',
  name: 'users',
  component: Layout,
  meta: {
    title: '用户管理',
    icon: 'user',
    breadcrumb: true,
    roles: ['users']
  },
  redirect: 'noRedirect',
  children: [
    {
      path: '/userManage/userManagement',
      name: 'userManage_userManagement',
      component: emptyRouterView,
      meta: {
        title: '小程序用户',
        roles: ['userManage_appletsUser']
      },
      redirect: '/userManage/userManagement/index',
      children: [
        makeSubPage('userManage/userManagement/index', '小程序用户', false),
        makeSubPage('userManage/userManagement/skinType', '皮肤类型管理', true),
        makeSubPage('userManage/userManagement/offlineData', '线下数据', true),
      ]
    },
    {
      path: '/userManage/virtualUser',
      name: 'userManage_virtualUser',
      component: emptyRouterView,
      meta: {
        title: '品牌虚拟用户',
        roles: ['userManage_virtualUser']
      },
      redirect: '/userManage/virtualUser/index',
      children: [
        makeSubPage('userManage/virtualUser/index', '品牌虚拟用户', false),
      ]
    },
    {
      path: '/userManage/deactivate',
      name: 'userManage_deactivate',
      component: emptyRouterView,
      meta: {
        title: '会员失效管理',
        roles: ['userManage_deactivate']
      },
      redirect: '/userManage/deactivate/index',
      children: [
        makeSubPage('userManage/deactivate/index', '会员失效管理', false),
      ]
    },
    {
      path: '/userManage/avatar',
      name: 'userManage_avatar',
      component: emptyRouterView,
      meta: {
        title: '预设头像管理',
        roles: ['userManage_avatar']
      },
      redirect: '/userManage/avatar/index',
      children: [
        makeSubPage('userManage/avatar/index', '预设头像管理', false)
      ]
    },
    {
      path: '/userManage/storeBindingRepair',
      name: 'userManage_storeBindingRepair',
      component: emptyRouterView,
      meta: {
        title: '修复门店绑定',
        roles: ['userManage_storeBindingRepair']
      },
      redirect: '/userManage/storeBindingRepair/index',
      children: [
        makeSubPage('userManage/storeBindingRepair/index', '修复门店绑定', false)
      ]
    },

    // makeSubPage('userManage/userManagement/index', '小程序用户', false, {
    //   roles: ['userManage_appletsUser']
    // }),
    // makeSubPage('userManage/virtualUser/index', '品牌虚拟用户', false, {
    //   roles: ['userManage_virtualUser']
    // })
  ]
}

export default userRouter
