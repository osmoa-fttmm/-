import Layout from '@/layout'
import emptyRouterView from '@/layout/emptyRouterView'

import {
  makeSubPage
} from '../tool'

const bookingRouter = {
  path: '/bookingManage',
  component: Layout,
  name: 'bookingManage',
  meta: {
    title: '预约管理',
    icon: 'healthy',
    breadcrumb: true,
    roles: ['bookingManage']
  },
  redirect: 'noRedirect',
  children: [
    {
      path: '/bookingManage/newBooking',
      name: 'bookingManage_newBooking',
      component: emptyRouterView,
      meta: {
        title: '新品预约管理',
        roles: ['bookingManage_newBooking']
      },
      redirect: '/bookingManage/newBooking/newGoodsList',
      children: [
        makeSubPage('bookingManage/newBooking/newGoodsList', '新品预约管理', false),
        makeSubPage('bookingManage/newBooking/index', '新品列表', true,{activeMenu:'/bookingManage/newBooking/newGoodsList'}),
        makeSubPage('bookingManage/newBooking/awardRecord', '中奖记录', true,{activeMenu:'/bookingManage/newBooking/newGoodsList'}),
        makeSubPage('bookingManage/newBooking/banner', 'banner管理', true,{activeMenu:'/bookingManage/newBooking/newGoodsList'}),
        makeSubPage('bookingManage/newBooking/bookingButton', '千人千面按钮', true,{activeMenu:'/bookingManage/newBooking/newGoodsList'}),
      ]
    },
    {
      path: '/bookingManage/careBooking',
      name: 'bookingManage_careBooking',
      component: emptyRouterView,
      meta: {
        title: '护理预约管理',
        roles: ['bookingManage_careBooking']
      },
      redirect: '/bookingManage/careBooking/careList',
      children: [
        makeSubPage('bookingManage/careBooking/careList', '护理预约管理', false),
        makeSubPage('bookingManage/careBooking/index', '护理列表', true,{activeMenu:'/bookingManage/careBooking/careList'}),
        makeSubPage('bookingManage/careBooking/banner', 'banner管理', true,{activeMenu:'/bookingManage/careBooking/careList'}),
        makeSubPage('bookingManage/careBooking/bookingButton', '千人千面按钮', true,{activeMenu:'/bookingManage/careBooking/careList'}),
      ]
    },
  ]
}

export default bookingRouter
