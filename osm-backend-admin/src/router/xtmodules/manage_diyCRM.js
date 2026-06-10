import Layout from '@/layout'
import emptyRouterView from '@/layout/emptyRouterView'
import {
  makeSubPage
} from '../tool'

const diyCRMRouter = {
  path: '/diyCRM',
  name: 'diyCRM',
  component: Layout,
  meta: {
    title: '开单助手',
    icon: 'money',
    breadcrumb: true,
    roles: ['diyCRM']
  },
  redirect: 'noRedirect',
  children: [
    {
      path: '/diyCRM/diyCRMStoreConfig',
      name: 'diyCRM_diyCRMStoreConfig',
      component: emptyRouterView,
      meta: {
        title: '门店管理',
        roles: ['diyCRMStoreConfig']
      },
      redirect: '/diyCRM/diyCRMStoreConfig/index',
      children: [
        makeSubPage('diyCRM/diyCRMStoreConfig/index', '门店清单', false),
        makeSubPage('diyCRM/diyCRMStoreOptionsConfig/index', '门店配置', false),
      ]
    },
    {
      path: '/diyCRM/orderConfig',
      name: 'diyCRM_orderConfig',
      component: emptyRouterView,
      meta: {
        title: '订单管理',
        roles: ['orderConfig']
      },
      redirect: '/diyCRM/orderConfig/index',
      children: [
        makeSubPage('diyCRM/orderConfig/index', '订单管理', false),
      ]
    },
    {
      path: '/diyCRM/dataConfig',
      name: 'diyCRM_dataConfig',
      component: emptyRouterView,
      meta: {
        title: '数据统计',
        roles: ['dataConfig']
      },
      redirect: '/diyCRM/dataConfig/index',
      children: [
        makeSubPage('diyCRM/dataConfig/index', '数据统计', false),
      ]
    },
    {
      path: '/diyCRM/couponConfig',
      name: 'diyCRM_couponConfig',
      component: emptyRouterView,
      meta: {
        title: '优惠券',
        roles: ['couponConfig']
      },
      redirect: '/diyCRM/couponConfig/index',
      children: [
        makeSubPage('diyCRM/couponGroup/index', '优惠券分组', false),
        makeSubPage('diyCRM/couponConfig/index', '优惠券配置', false),
        makeSubPage('diyCRM/couponRecord/index', '券码记录', false),
      ]
    },
  ]
}

export default diyCRMRouter
