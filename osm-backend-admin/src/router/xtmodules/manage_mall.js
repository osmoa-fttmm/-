import Layout from '@/layout'
import emptyRouterView from '@/layout/emptyRouterView'
import {
  makeSubPage
} from '../tool'

/**
 * Mall (商城管理) - ISSUE-105 Sprint 2
 *
 * Permission nodes (align with backend auth rules):
 *   mall / mall_category / mall_product / mall_order / mall_refund / mall_image
 *
 * Backend is PHP (mrzz). See src/api/mall/ for endpoint wrappers.
 */
const mallRouter = {
  path: '/mall',
  name: 'mall',
  component: Layout,
  meta: {
    title: '商城管理',
    icon: 'shopping',
    breadcrumb: true,
    roles: ['mall']
  },
  redirect: 'noRedirect',
  children: [
    {
      path: '/mall/category',
      name: 'mall_category',
      component: emptyRouterView,
      meta: {
        title: '商品分类',
        roles: ['mall_category']
      },
      redirect: '/mall/category/index',
      children: [
        makeSubPage('mall/category/index', '商品分类', false)
      ]
    },
    {
      path: '/mall/product',
      name: 'mall_product',
      component: emptyRouterView,
      meta: {
        title: '商品管理',
        roles: ['mall_product']
      },
      redirect: '/mall/product/index',
      children: [
        makeSubPage('mall/product/index', '商品管理', false)
      ]
    },
    {
      path: '/mall/order',
      name: 'mall_order',
      component: emptyRouterView,
      meta: {
        title: '订单管理',
        roles: ['mall_order']
      },
      redirect: '/mall/order/index',
      children: [
        makeSubPage('mall/order/index', '订单管理', false)
      ]
    },
    {
      path: '/mall/refund',
      name: 'mall_refund',
      component: emptyRouterView,
      meta: {
        title: '退款管理',
        roles: ['mall_refund']
      },
      redirect: '/mall/refund/index',
      children: [
        makeSubPage('mall/refund/index', '退款管理', false)
      ]
    },
    {
      path: '/mall/image',
      name: 'mall_image',
      component: emptyRouterView,
      meta: {
        title: '图片素材库',
        roles: ['mall_image']
      },
      redirect: '/mall/image/index',
      children: [
        makeSubPage('mall/image/index', '图片素材库', false)
      ]
    },
    {
      path: '/mall/merchant',
      name: 'mall_merchant',
      component: emptyRouterView,
      meta: {
        title: '商户配置',
        roles: ['mall_merchant']
      },
      redirect: '/mall/merchant/index',
      children: [
        makeSubPage('mall/merchant/index', '商户配置', false)
      ]
    }
  ]
}

export default mallRouter
