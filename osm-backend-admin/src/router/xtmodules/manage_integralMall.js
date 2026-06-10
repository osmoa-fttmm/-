import Layout from '@/layout'
import emptyRouterView from '@/layout/emptyRouterView'
import {
  makeSubPage
} from '../tool'

const integralRouter = {
  path: '/integralMall',
  name: 'integralMall',
  component: Layout,
  meta: {
    title: '积分商城',
    icon: 'shopping',
    breadcrumb: true,
    roles: ['integralMall']
  },
  redirect: 'noRedirect',
  children: [
    {
      path: '/integralMall/giftConfig',
      name: 'integralMall_giftConfig',
      component: emptyRouterView,
      meta: {
        title: '礼品橱窗配置',
        roles: ['giftConfig']
      },
      redirect: '/integralMall/giftConfig/index',
      children: [
        makeSubPage('integralMall/giftConfig/index', '礼品橱窗配置', false)
      ]
    },
    {
      path: '/integralMall/exchangeRecord',
      name: 'integralMall_exchangeRecord',
      component: emptyRouterView,
      meta: {
        title: '兑换记录',
        roles: ['exchangeRecord']
      },
      redirect: '/integralMall/exchangeRecord/index',
      children: [
        makeSubPage('integralMall/exchangeRecord/index', '兑换记录', false)
      ]
    },
    {
      path: '/integralMall/posExchangeRecord',
      name: 'integralMall_posExchangeRecord',
      component: emptyRouterView,
      meta: {
        title: 'POS兑换记录',
        roles: ['posExchangeRecord']
      },
      redirect: '/integralMall/posExchangeRecord/index',
      children: [
        makeSubPage('integralMall/posExchangeRecord/index', 'POS兑换记录', false)
      ]
    },
    {
      path: '/integralMall/giftSendTask',
      name: 'integralMall_giftSendTask',
      component: emptyRouterView,
      meta: {
        title: '礼品手动发放',
        roles: ['giftSendTask']
      },
      redirect: '/integralMall/giftSendTask/index',
      children: [
        makeSubPage('integralMall/giftSendTask/index', '礼品手动发放', false),
        makeSubPage('integralMall/giftSendTask/create', '新建发放任务', true),
        makeSubPage('integralMall/giftSendTask/detail', '任务详情', true, null, '/:id')
      ]
    }
  ]
}

export default integralRouter
