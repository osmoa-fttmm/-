import Layout from '@/layout'
import emptyRouterView from '@/layout/emptyRouterView'
import {
  makeSubPage
} from '../tool'

const payMallRouter = {
  path: '/payMall',
  name: 'payMall',
  component: Layout,
  meta: {
    title: '在线商城',
    icon: 'shopping',
    breadcrumb: true,
    roles: ['payMall']
  },
  redirect: 'noRedirect',
  children: [
    {
      path: '/payMall/goodConfig',
      name: 'payMall_goodConfig',
      component: emptyRouterView,
      meta: {
        title: '商品管理',
        roles: ['goodConfig']
      },
      redirect: '/payMall/goodConfig/index',
      children: [
        makeSubPage('payMall/goodConfig/index', '商品管理', false),
      ]
    },
    {
      path: '/payMall/specificationsConfig',
      name: 'payMall_specificationsConfig',
      component: emptyRouterView,
      meta: {
        title: '规格管理',
        roles: ['specificationsConfig']
      },
      redirect: '/payMall/specificationsConfig/index',
      children: [
        makeSubPage('payMall/specificationsConfig/index', '规格管理', false),
      ]
    },
    {
      path: '/payMall/goodgiftConfig',
      name: 'paylMall_goodgiftConfig',
      component: emptyRouterView,
      meta: {
        title: '赠品管理',
        roles: ['goodgiftConfig']
      },
      redirect: '/payMall/goodgiftConfig/index',
      children: [
        makeSubPage('payMall/goodgiftConfig/index', '赠品管理', false),
      ]
    },
    {
      path: '/payMall/orderConfig',
      name: 'paylMall_orderConfig',
      component: emptyRouterView,
      meta: {
        title: '订单管理',
        roles: ['orderConfig']
      },
      redirect: '/payMall/orderConfig/index',
      children: [
        makeSubPage('payMall/orderConfig/index', '订单管理', false),
      ]
    },
    // makeSubPage('payMall/giftConfig/index', '礼品橱窗配置', false, {
    //   roles: ['giftConfig']
    // }),
    // makeSubPage('payMall/exchangeRecord/index', '兑换记录', false, {
    //   roles: ['exchangeRecord']
    // })
  ]
}

export default payMallRouter
