import Layout from '@/layout'
import emptyRouterView from '@/layout/emptyRouterView'
import {
  makeSubPage
} from '../tool'

const goodsRouter = {
  path: '/commodityLibrary',
  component: Layout,
  name: 'commodityLibrary',
  meta: {
    title: '商品库',
    icon: 'goods',
    breadcrumb: true,
    roles: ['commodityLibrary']
  },
  redirect: 'noRedirect',
  children: [
    {
      path: '/commodityLibrary/basicGoods',
      name: 'commodityLibrary_basicGoods',
      component: emptyRouterView,
      meta: {
        title: '基础商品',
        roles: ['commodityLibrary_basicGoods']
      },
      redirect: '/commodityLibrary/basicGoods/index',
      children: [
        makeSubPage('commodityLibrary/basicGoods/index', '基础商品', false),
      ]
    },
    {
      path: '/commodityLibrary/bargainGoods',
      name: 'commodityLibrary_bargainGoods',
      component: emptyRouterView,
      meta: {
        title: '砍价商品',
        roles: ['commodityLibrary_bargainGoods']
      },
      redirect: '/commodityLibrary/bargainGoods/index',
      children: [
        makeSubPage('commodityLibrary/bargainGoods/index', '砍价商品', false),
      ]
    },
    {
      path: '/commodityLibrary/groupGoods',
      name: 'commodityLibrary_groupGoods',
      component: emptyRouterView,
      meta: {
        title: '拼团商品',
        roles: ['commodityLibrary_groupGoods']
      },
      redirect: '/commodityLibrary/groupGoods/index',
      children: [
        makeSubPage('commodityLibrary/groupGoods/index', '拼团商品', false),
      ]
    },
    {
      path: '/commodityLibrary/blindBoxGoods',
      name: 'commodityLibrary_blindBoxGoods',
      component: emptyRouterView,
      meta: {
        title: '盲盒商品',
        roles: ['commodityLibrary_blindBoxGoods']
      },
      redirect: '/commodityLibrary/blindBoxGoods/index',
      children: [
        makeSubPage('commodityLibrary/blindBoxGoods/index', '盲盒商品', false),
      ]
    },
    {
      path: '/commodityLibrary/activityGoods',
      name: 'commodityLibrary_activityGoods',
      component: emptyRouterView,
      meta: {
        title: '活动商品',
        roles: ['commodityLibrary_activityGoods']
      },
      redirect: '/commodityLibrary/activityGoods/index',
      children: [
        makeSubPage('commodityLibrary/activityGoods/index', '活动商品', false),
        makeSubPage('commodityLibrary/goodsSort/index', '商品分类', true, null),
      ]
    },
    {
      path: '/commodityLibrary/tweHoursGoods',
      name: 'commodityLibrary_tweHoursGoods',
      component: emptyRouterView,
      meta: {
        title: '24好玩商品',
        roles: ['commodityLibrary_tweHoursGoods']
      },
      redirect: '/commodityLibrary/tweHoursGoods/index',
      children: [
        makeSubPage('commodityLibrary/tweHoursGoods/index', '24好玩商品', false),
        // makeSubPage('commodityLibrary/goodsSort/index', '商品分类', true, null),
      ]
    },
  ]
}

export default goodsRouter
