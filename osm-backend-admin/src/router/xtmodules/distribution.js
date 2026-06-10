import Layout from '@/layout'
import emptyRouterView from '@/layout/emptyRouterView'
import {
  makeSubPage
} from '../tool'

const integralRouter = {
  path: '/distribution',
  name:'distribution',
  component: Layout,
  meta: {
    title: '二级分销',
    icon: 'list',
    breadcrumb: true,
    roles: ['distribution']
  },
  redirect: 'noRedirect',
  children: [
    {
      path: '/distribution/distributionManage',
      name: 'distribution_distributionManage',
      component: emptyRouterView,
      meta: {
        title: '二级分销管理',
        roles: ['distribution_distributionManage']
      },
      redirect: '/distribution/distributionManage/index',
      children: [
        makeSubPage('distribution/distributionManage/index', '二级分销管理', false),
        makeSubPage('distribution/distributionManage/goodsList', '分销奖励商品', true),
        makeSubPage('distribution/distributionManage/addDistribution', '基础奖励', true, null, '/:id'),
        makeSubPage('distribution/distributionBanner/index', '二级分销banner', true,{activeMenu:'/distribution/distributionManage/index'}),
        makeSubPage('distribution/distributionManage/rewardRecord', '奖励记录', true),
        makeSubPage('distribution/comprehensiveReward/index', '二级分销综合奖励', true,{activeMenu:'/distribution/distributionManage/index'}),
        makeSubPage('distribution/comprehensiveReward/rewardRecord', '完成裂变记录', true,{activeMenu:'/distribution/distributionManage/index'}, '/:id'),
      ]
    },
    // {
    //   path: '/distribution/distributionBanner',
    //   name: 'distribution_distributionBanner',
    //   component: emptyRouterView,
    //   meta: {
    //     title: '二级分销banner',
    //     roles: ['distribution_distributionBanner']
    //   },
    //   redirect: '/distribution/distributionBanner/index',
    //   children: [
    //     makeSubPage('distribution/distributionBanner/index', '二级分销banner', false),
    //   ]
    // },
    // {
    //   path: '/distribution/comprehensiveReward',
    //   name: 'distribution_comprehensiveReward',
    //   component: emptyRouterView,
    //   meta: {
    //     title: '二级分销综合奖励',
    //     roles: ['distribution_comprehensiveReward']
    //   },
    //   redirect: '/distribution/comprehensiveReward/index',
    //   children: [
    //     makeSubPage('distribution/comprehensiveReward/index', '二级分销综合奖励', false),
    //   ]
    // }
  ]
}

export default integralRouter
