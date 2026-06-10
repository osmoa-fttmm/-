import Layout from '@/layout'
import emptyRouterView from '@/layout/emptyRouterView'

import {
  makeSubPage
} from '../tool'

const bannerRouter = {
  path: '/bannerManage',
  component: Layout,
  name: 'bannerManage',
  meta: {
    title: 'Banner管理',
    icon: 'theme',
    breadcrumb: true,
    roles: ['bannerManage']
  },
  redirect: 'noRedirect',
  children: [
    {
      path: '/bannerManage/banner',
      name: 'bannerManage_banner',
      component: emptyRouterView,
      meta: {
        title: 'Banner管理',
        roles: ['bannerManage_banner']
      },
      redirect: '/bannerManage/banner/index',
      children: [
        makeSubPage('bannerManage/banner/index', 'Banner管理', false),
      ]
    },
    {
      path: '/bannerManage/advertising',
      name: 'bannerManage_advertising',
      component: emptyRouterView,
      meta: {
        title: '开屏广告',
        roles: ['bannerManage_advertising']
      },
      redirect: '/bannerManage/advertising/index',
      children: [
        makeSubPage('bannerManage/advertising/index', '开屏广告', false),
        makeSubPage('bannerManage/advertising/addAdvertising', '新增广告', true, null, '/:id')
      ]
    },
    {
      path: '/bannerManage/hot',
      name: 'bannerManage_hot',
      component: emptyRouterView,
      meta: {
        title: '热门内容管理',
        roles: ['bannerManage_hot']
      },
      redirect: '/bannerManage/hot/index',
      children: [
        makeSubPage('bannerManage/hot/index', '热门内容管理', false),
      ]
    },
    // makeSubPage('bannerManage/banner/index', 'Banner管理', false, {
    //   roles: ['bannerManage_banner']
    // }),
    // makeSubPage('bannerManage/advertising/index', '开屏广告', false, {
    //   roles: ['bannerManage_advertising']
    // }),
    // makeSubPage('bannerManage/advertising/addAdvertising', '新增广告', true, null, '/:id')
  ]
}

export default bannerRouter
