import Layout from '@/layout'
import emptyRouterView from '@/layout/emptyRouterView'
import {
  makeSubPage
} from '../tool'

const bingKunDataRouter = {
  path: '/thirdparty',
  component: Layout,
  name: 'thirdparty',
  meta: {
    title: '第三方数据管理',
    icon: 'report',
    breadcrumb: true,
    roles: ['thirdparty']
  },
  redirect: 'noRedirect',
  children: [
        {
      path: '/thirdparty/memberPolicy',
      name: 'thirdparty_memberPolicy',
      component: emptyRouterView,
      meta: {
        title: '秉坤会员政策',
        roles: ['thirdparty_memberPolicy']
      },
      redirect: '/thirdparty/memberPolicy/index',
      children: [
        makeSubPage('thirdparty/memberPolicy/index', '秉坤会员政策', false)
      ]
    },
    {
      path: '/thirdparty/bingkunStore',
      name: 'thirdparty_bingkunStore',
      component: emptyRouterView,
      meta: {
        title: '秉坤门店管理',
        roles: ['thirdparty_bingkunStore']
      },
      redirect: '/thirdparty/bingkunStore/index',
      children: [
        makeSubPage('thirdparty/bingkunStore/index', '秉坤门店管理', false),
        makeSubPage('thirdparty/bingkunStore/offlineStore', '线下门店数据', true)
      ]
    },
    {
      path: '/thirdparty/bingKunMembers',
      name: 'thirdparty_bingKunMembers',
      component: emptyRouterView,
      meta: {
        title: '秉坤会员管理',
        roles: ['thirdparty_bingKunMembers']
      },
      redirect: '/thirdparty/bingKunMembers/index',
      children: [
        makeSubPage('thirdparty/bingKunMembers/index', '秉坤会员管理', false),
        makeSubPage('thirdparty/bingKunMembers/integral', '积分明细', true),
        makeSubPage('thirdparty/bingKunMembers/consumption', '消费记录', true),
        makeSubPage('thirdparty/bingKunMembers/record', '兑换记录', true)
      ]
    },
    {
      path: '/thirdparty/bingKunSales',
      name: 'thirdparty_bingKunSales',
      component: emptyRouterView,
      meta: {
        title: '秉坤销量管理',
        roles: ['thirdparty_bingKunSales']
      },
      redirect: '/thirdparty/bingKunSales/index',
      children: [
        makeSubPage('thirdparty/bingKunSales/index', '秉坤销量管理', false),
      ]
    },
    {
      path: '/thirdparty/bingKunDashboard',
      name: 'thirdparty_bingKunDashboard',
      component: emptyRouterView,
      meta: {
        title: '秉坤数据看板',
        roles: ['thirdparty_bingKunDashboard']
      },
      redirect: '/thirdparty/bingKunDashboard/index',
      children: [
        makeSubPage('thirdparty/bingKunDashboard/index', '秉坤数据看板', false),
        makeSubPage('thirdparty/bingKunDashboard/sales', '销售分析', true),
        makeSubPage('thirdparty/bingKunDashboard/products', '产品分析', true),
        makeSubPage('thirdparty/bingKunDashboard/ba', '导购分析', true),
        makeSubPage('thirdparty/bingKunDashboard/members', '会员分析', true),
        makeSubPage('thirdparty/bingKunDashboard/stores', '门店分析', true),
        makeSubPage('thirdparty/bingKunDashboard/returns', '退货分析', true)
      ]
    },
    {
      path: '/thirdparty/bingKunProducts',
      name: 'thirdparty_bingKunProducts',
      component: emptyRouterView,
      meta: {
        title: '秉坤产品管理',
        roles: ['thirdparty_bingKunProducts']
      },
      redirect: '/thirdparty/bingKunProducts/newProduct',
      children: [
        makeSubPage('thirdparty/bingKunProducts/newProduct', '产品库', false),
        makeSubPage('thirdparty/bingKunProducts/starProduct', '产品分组', true, { activeMenu: '/thirdparty/bingKunProducts/newProduct' }),
        makeSubPage('thirdparty/bingKunProducts/series', '分组产品配置', true, { activeMenu: '/thirdparty/bingKunProducts/newProduct' }),
        makeSubPage('thirdparty/bingKunProducts/seriesProducts', '系列产品配置', true, { activeMenu: '/thirdparty/bingKunProducts/newProduct' })
      ]
    },
    {
      path: '/thirdparty/bingKunSync',
      name: 'thirdparty_bingKunSync',
      component: emptyRouterView,
      meta: {
        title: '秉坤同步管理',
        roles: ['thirdparty_bingKunSync']
      },
      redirect: '/thirdparty/bingKunSync/index',
      children: [
        makeSubPage('thirdparty/bingKunSync/index', '同步概览', false),
        makeSubPage('thirdparty/bingKunSync/history', '批次历史', false),
        makeSubPage('thirdparty/bingKunSync/detail', '批次详情', true, { activeMenu: '/thirdparty/bingKunSync/history' }, '/:batchId'),
        makeSubPage('thirdparty/bingKunSync/quality', '数据质量', false)
      ]
    },
    {
      path: '/thirdparty/memberBenefit',
      name: 'thirdparty_memberBenefit',
      component: emptyRouterView,
      meta: {
        title: '会员权益',
        roles: ['thirdparty_memberBenefit']
      },
      redirect: '/thirdparty/memberBenefit/index',
      children: [
        makeSubPage('thirdparty/memberBenefit/index', '会员权益', false)
      ]
    },
    {
      path: '/thirdparty/weChatUsers',
      name: 'thirdparty_weChatUsers',
      component: emptyRouterView,
      meta: {
        title: '企微成员管理',
        roles: ['thirdparty_weChatUsers']
      },
      redirect: '/thirdparty/weChatUsers/index',
      children: [
        makeSubPage('thirdparty/weChatUsers/index', '企微成员管理', false),
      ]
    },
    {
      path: '/thirdparty/weChatCode',
      name: 'thirdparty_weChatCode',
      component: emptyRouterView,
      meta: {
        title: '企微二维码',
        roles: ['thirdparty_weChatCode']
      },
      redirect: '/thirdparty/weChatCode/index',
      children: [
        makeSubPage('thirdparty/weChatCode/index', '企微二维码', false),
      ]
    },
    {
      path: '/thirdparty/weChatGroup',
      name: 'thirdparty_weChatGroup',
      component: emptyRouterView,
      meta: {
        title: '企微客户群管理',
        roles: ['thirdparty_weChatGroup']
      },
      redirect: '/thirdparty/weChatGroup/index',
      children: [
        makeSubPage('thirdparty/weChatGroup/index', '企微客户群管理', false),
        makeSubPage('thirdparty/weChatGroup/chatGroup', '客户群编组管理', true),
      ]
    },
    {
      path: '/thirdparty/weChatTag',
      name: 'thirdparty_weChatTag',
      component: emptyRouterView,
      meta: {
        title: '企微标签管理',
        roles: ['thirdparty_weChatTag']
      },
      redirect: '/thirdparty/weChatTag/index',
      children: [
        makeSubPage('thirdparty/weChatTag/index', '企微标签管理', false)
      ]
    },

  ]
}

export default bingKunDataRouter
