import Layout from '@/layout'
import emptyRouterView from '@/layout/emptyRouterView'
import {
  makeSubPage
} from '../tool'

const contentRouter = {
  path: '/content',
  component: Layout,
  name: 'content',
  meta: {
    title: '内容管理',
    icon: 'component',
    breadcrumb: true,
    roles: ['content']
  },
  redirect: 'noRedirect',
  children: [
    {
      path: '/content/contribute',
      name: 'content_contribute',
      component: emptyRouterView,
      meta: {
        title: '用户投稿',
        roles: ['content_contribute']
      },
      redirect: '/content/contribute/index',
      children: [
        makeSubPage('content/contribute/index', '用户投稿', false),
      ]
    },
    {
      path: '/content/officialPublish',
      name: 'content_officialPublish',
      component: emptyRouterView,
      meta: {
        title: '官方发稿',
        roles: ['content_officialPublish']
      },
      redirect: '/content/officialPublish/index',
      children: [
        makeSubPage('content/officialPublish/index', '官方发稿', false),
      ]
    },
    {
      path: '/content/brandStory',
      name: 'content_brandStory',
      component: emptyRouterView,
      meta: {
        title: '品牌故事',
        roles: ['content_brandStory']
      },
      redirect: '/content/brandStory/index',
      children: [
        makeSubPage('content/brandStory/index', '品牌故事', false),
      ]
    },
    {
      path: '/content/productInfo',
      name: 'content_productInfo',
      component: emptyRouterView,
      meta: {
        title: '产品信息',
        roles: ['content_productInfo']
      },
      redirect: '/content/productInfo/index',
      children: [
        makeSubPage('content/productInfo/index', '产品信息', false),
      ]
    },
    {
      path: '/content/topicSquare',
      name: 'content_topicSquare',
      component: emptyRouterView,
      meta: {
        title: '话题广场',
        roles: ['content_topicSquare']
      },
      redirect: '/content/topicSquare/index',
      children: [
        makeSubPage('content/topicSquare/index', '话题广场', false),
        makeSubPage('content/topicSquare/center', '话题广场banner管理', true),
      ]
    },

    // makeSubPage('content/contribute/index', '用户投稿', false, {
    //   roles: ['content_contribute']
    // }),
    // makeSubPage('content/officialPublish/index', '官方发稿', false, {
    //   roles: ['content_officialPublish']
    // }),
    // makeSubPage('content/brandStory/index', '品牌故事', false, {
    //   roles: ['content_brandStory']
    // }),
    // makeSubPage('content/productInfo/index', '产品信息', false, {
    //   roles: ['content_productInfo']
    // }),

  ]
}

export default contentRouter
