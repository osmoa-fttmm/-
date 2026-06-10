import create from '../../utils/create'
import store from '../../store/index'
import subapi from '../../api/subapi'

//获取应用实例
const app = getApp()

// ===== 页面静态常量（不参与 setData 序列化开销） =====
var ICON_CHEVRON_DOWN = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9IiNBRUFFQjIiIHN0cm9rZS13aWR0aD0iMS41IiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Im02IDkgNiA2IDYtNiIvPjwvc3ZnPg=='

var BRAND_STORY_IMG1 = 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/assets/img/2026_update/brand_story_about3.jpg'
var BRAND_STORY_IMG2 = 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/assets/img/2026_update/brand_story_texture.png'
var BRAND_STORY_LOGO = 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/assets/img/2026_update/brand_story_osm_logo.png'

create.Page(store, {
  use: [
    'screenHeight',
    'topLift',
    'bottomLift',
    'isBan',
    'isVip',
    'isLogin',
    'userInfo',
    'inviteOpenid',
    'openid',
    'siteResources'
  ],

  /**
   * 页面的初始数据
   */
  data: {
    activeTab: 'story',
    expandedSeries: {},
    productSeries: [],
    productsLoaded: false,
    scrollTopNum: '',
    showPage: false,
    isSkeleton: true,
    pageReady: false,
    statusBarHeight: 0,
    storyAnims: {},
    parallaxOffsets: {},
    // 品牌咨询
    newsLists: [],
    newsLoaded: false,
    newsCurrpage: 1,
    newsAllpages: 0,
    newsIsLoaded: false,
    newsShowMore: false,
    newsNoMore: false,
    // 引用页面常量
    brandStoryImg1: BRAND_STORY_IMG1,
    brandStoryImg2: BRAND_STORY_IMG2,
    brandStoryLogo: BRAND_STORY_LOGO,
    iconChevronDown: ICON_CHEVRON_DOWN
  },

  // 初始化
  init() {
    this.setData({ showPage: true })
  },

  //回顶部
  goScrollTop() {
    this.setData({ scrollTopNum: 0 })
  },

  // ===== 滚动触发动画（IntersectionObserver） =====
  _setupStoryAnims: function() {
    if (this._storyObservers) return
    var that = this
    that._storyObservers = []
    var ids = ['para1', 'quote1', 'para2', 'img1', 'brand', 'img2', 'quote2', 'final', 'logo']

    for (var i = 0; i < ids.length; i++) {
      (function(id) {
        var obs = wx.createIntersectionObserver(that, { thresholds: [0.15] })
        obs.relativeToViewport({ bottom: -40 })
        obs.observe('#story-' + id, function(res) {
          if (res.intersectionRatio >= 0.15) {
            that.setData({ ['storyAnims.' + id]: true })
            obs.disconnect()
          }
        })
        that._storyObservers.push(obs)
      })(ids[i])
    }
  },

  // ===== 计算视差偏移量 =====
  _calcParallaxOffsets: function() {
    var that = this
    var query = wx.createSelectorQuery()
    query.select('.main-cont').boundingClientRect()
    query.select('.ph-brand').boundingClientRect()
    query.select('.ph-quote1').boundingClientRect()
    query.select('.ph-quote2').boundingClientRect()
    query.exec(function(res) {
      if (!res[0]) return
      var base = res[0].top
      var offsets = {}
      if (res[1]) offsets.brand = Math.round(res[1].top - base)
      if (res[2]) offsets.quote1 = Math.round(res[2].top - base)
      if (res[3]) offsets.quote2 = Math.round(res[3].top - base)
      that.setData({ parallaxOffsets: offsets })
    })
  },

  _cleanupStoryAnims: function() {
    if (this._storyObservers) {
      for (var i = 0; i < this._storyObservers.length; i++) {
        this._storyObservers[i].disconnect()
      }
      this._storyObservers = null
    }
  },

  // ===== Tab 切换 =====
  switchTab(e) {
    var tab = e.currentTarget.dataset.tab
    if (tab === this.data.activeTab) return
    this.setData({
      activeTab: tab,
      scrollTopNum: 0
    })
    // 首次切换到产品 tab 时加载数据
    if (tab === 'products' && !this.data.productsLoaded) {
      this.getProdClass()
    }
    // 首次切换到品牌咨询 tab 时加载数据
    if (tab === 'news' && !this.data.newsLoaded) {
      this.getNews()
    }
    // 切回故事 tab 时确保动画观察器就绪
    if (tab === 'story') {
      this._setupStoryAnims()
    }
  },

  // ===== 获取品牌咨询列表 =====
  getNews() {
    var that = this
    subapi.brands.getnewsList({
      currpage: 1,
      pagesize: 10,
      brandType: '',
      storyStatus: 1
    }).then(function(res) {
      if (res.err == 0) {
        that.data.newsAllpages = res.data.pages
        var arr = []
        for (var i = 0; i < res.data.list.length; i++) {
          arr.push({
            id: res.data.list[i].id || '',
            img: res.data.list[i].coverImage || '',
            title: res.data.list[i].title,
            viewNum: res.data.list[i].clickCount,
            delay: ((i + 1) * 80) + 'ms'
          })
        }
        that.setData({
          newsLists: arr,
          newsLoaded: true,
          newsIsLoaded: true
        })
        if (!that.data.pageReady) {
          setTimeout(function() {
            that.setData({ pageReady: true })
          }, 80)
        }
      } else {
        app.myShowToast(res.msg)
        that.setData({ newsLoaded: true })
      }
    }).catch(function() {
      app.myShowToast('加载失败，请重试')
      that.setData({ newsLoaded: true })
    })
  },

  // ===== 加载更多品牌咨询 =====
  getMoreNews() {
    if (!this.data.newsIsLoaded) return
    if (this.data.newsCurrpage >= this.data.newsAllpages) {
      this.setData({ newsShowMore: true, newsNoMore: true })
      return
    }
    this.data.newsCurrpage++
    this.setData({ newsIsLoaded: false, newsShowMore: true, newsNoMore: false })
    var that = this
    subapi.brands.getnewsList({
      currpage: that.data.newsCurrpage,
      pagesize: 10,
      brandType: '',
      storyStatus: 1
    }).then(function(res) {
      if (res.err == 0) {
        that.data.newsAllpages = res.data.pages
        var arr = that.data.newsLists.slice()
        var startIndex = arr.length
        for (var i = 0; i < res.data.list.length; i++) {
          arr.push({
            id: res.data.list[i].id || '',
            img: res.data.list[i].coverImage || '',
            title: res.data.list[i].title,
            viewNum: res.data.list[i].clickCount,
            delay: ((startIndex + i + 1) * 80) + 'ms'
          })
        }
        that.setData({
          newsLists: arr,
          newsShowMore: false,
          newsIsLoaded: true
        })
      } else {
        app.myShowToast(res.msg)
      }
    }).catch(function() {
      app.myShowToast('加载失败')
      that.setData({ newsIsLoaded: true, newsShowMore: false })
    })
  },

  // ===== 滚动到底部触发加载更多 =====
  onScrollToLower() {
    if (this.data.activeTab === 'news') {
      this.getMoreNews()
    }
  },

  // ===== 跳转品牌咨询详情 =====
  goNewsDetail(e) {
    var id = e.currentTarget.dataset.id
    wx.navigateTo({ url: '/pages/brand/detail?id=' + id })
  },

  // ===== 获取产品系列分类 =====
  getProdClass() {
    var that = this
    subapi.brands.getProdClass({}).then(function(res) {
      if (res.err == 0) {
        var series = []
        if (res.data && res.data.list && res.data.list.length > 0) {
          for (var i = 0; i < res.data.list.length; i++) {
            var item = res.data.list[i]
            series.push({
              id: item.id,
              name: item.sortName || '',
              picture: item.picture || '',
              desc: '',
              count: '',
              products: null,
              delay: (i * 60) + 'ms'
            })
          }
        }
        // 先加载所有系列的产品，再一次性渲染有产品的
        if (series.length > 0) {
          var loaded = 0
          var total = series.length
          for (var k = 0; k < series.length; k++) {
            (function(idx, sid) {
              subapi.brands.getBrandPro({
                topCategory: sid, pagesize: 20, currpage: 1, productsStatus: 1
              }).then(function(pRes) {
                if (pRes.err == 0 && pRes.data && pRes.data.list && pRes.data.list.length > 0) {
                  var products = []
                  for (var p = 0; p < pRes.data.list.length; p++) {
                    var item2 = pRes.data.list[p]
                    products.push({
                      id: item2.id,
                      name: item2.title || '',
                      img: item2.coverImage || (item2.picture && item2.picture.split(',')[0]) || ''
                    })
                  }
                  series[idx].products = products
                  series[idx].count = products.length
                } else {
                  series[idx].products = []
                  series[idx].count = 0
                }
              }).catch(function() {
                series[idx].products = []
                series[idx].count = 0
              }).finally(function() {
                loaded++
                if (loaded >= total) {
                  // 全部加载完成，过滤空系列，展开有产品的
                  var expanded = {}
                  for (var m = 0; m < series.length; m++) {
                    if (series[m].products && series[m].products.length > 0) {
                      expanded[series[m].id] = true
                    }
                  }
                  that.setData({
                    productSeries: series,
                    expandedSeries: expanded,
                    productsLoaded: true,
                    pageReady: true
                  })
                }
              })
            })(k, series[k].id)
          }
        } else {
          that.setData({ productSeries: series, productsLoaded: true, pageReady: true })
        }
      } else {
        app.myShowToast(res.msg)
      }
    }).catch(function() {
      app.myShowToast('加载失败，请重试')
      that.setData({ productsLoaded: true })
    })
  },

  // ===== 静默刷新产品数据（不显示 loading，保持展开/收起状态） =====
  _silentRefreshProducts: function() {
    var that = this
    // 节流：距上次刷新不足 30 秒则跳过
    var now = Date.now()
    if (that._lastSilentRefresh && now - that._lastSilentRefresh < 30000) return
    that._lastSilentRefresh = now
    subapi.brands.getProdClass({}).then(function(res) {
      if (res.err == 0) {
        var series = []
        if (res.data && res.data.list && res.data.list.length > 0) {
          for (var i = 0; i < res.data.list.length; i++) {
            var item = res.data.list[i]
            series.push({
              id: item.id,
              name: item.sortName || '',
              picture: item.picture || '',
              desc: '',
              count: '',
              products: null,
              delay: (i * 60) + 'ms'
            })
          }
        }
        if (series.length > 0) {
          var loaded = 0
          var total = series.length
          for (var k = 0; k < series.length; k++) {
            (function(idx, sid) {
              subapi.brands.getBrandPro({
                topCategory: sid, pagesize: 20, currpage: 1, productsStatus: 1
              }).then(function(pRes) {
                if (pRes.err == 0 && pRes.data && pRes.data.list && pRes.data.list.length > 0) {
                  var products = []
                  for (var p = 0; p < pRes.data.list.length; p++) {
                    var item2 = pRes.data.list[p]
                    products.push({
                      id: item2.id,
                      name: item2.title || '',
                      img: item2.coverImage || (item2.picture && item2.picture.split(',')[0]) || ''
                    })
                  }
                  series[idx].products = products
                  series[idx].count = products.length
                } else {
                  series[idx].products = []
                  series[idx].count = 0
                }
              }).catch(function() {
                series[idx].products = []
                series[idx].count = 0
              }).finally(function() {
                loaded++
                if (loaded >= total) {
                  // 弱网保护：至少有一个系列有产品才更新，避免清空已有数据
                  var hasAnyProducts = false
                  for (var m = 0; m < series.length; m++) {
                    if (series[m].products && series[m].products.length > 0) {
                      hasAnyProducts = true
                      break
                    }
                  }
                  if (hasAnyProducts) {
                    that.setData({ productSeries: series })
                  }
                }
              })
            })(k, series[k].id)
          }
        } else {
          that.setData({ productSeries: series })
        }
      }
      // 静默刷新失败不提示，不影响用户体验
    }).catch(function() {
      // 静默刷新失败不提示
    })
  },

  // ===== 静默刷新品牌咨询（不显示 loading） =====
  _silentRefreshNews: function() {
    var that = this
    var now = Date.now()
    if (that._lastSilentNewsRefresh && now - that._lastSilentNewsRefresh < 30000) return
    that._lastSilentNewsRefresh = now
    subapi.brands.getnewsList({
      currpage: 1,
      pagesize: 10,
      brandType: '',
      storyStatus: 1
    }).then(function(res) {
      if (res.err == 0 && res.data && res.data.list && res.data.list.length > 0) {
        var arr = []
        for (var i = 0; i < res.data.list.length; i++) {
          arr.push({
            id: res.data.list[i].id || '',
            img: res.data.list[i].coverImage || '',
            title: res.data.list[i].title,
            viewNum: res.data.list[i].clickCount,
            delay: ((i + 1) * 80) + 'ms'
          })
        }
        that.setData({ newsLists: arr, newsAllpages: res.data.pages, newsCurrpage: 1 })
      }
    }).catch(function() {
      // 静默刷新失败不提示
    })
  },

  // ===== 展开/收起系列 =====
  toggleSeries(e) {
    var seriesId = e.currentTarget.dataset.id
    var current = this.data.expandedSeries[seriesId]
    this.setData({ ['expandedSeries.' + seriesId]: !current })
  },

  // ===== 获取系列产品 =====
  getSeriesProducts(seriesId) {
    var that = this

    subapi.brands.getBrandPro({
      topCategory: seriesId,
      pagesize: 20,
      currpage: 1,
      productsStatus: 1
    }).then(function(res) {
      if (res.err == 0) {
        // 异步回调中重新查找索引，防止列表变动导致 idx 过期
        var freshIdx = that._findSeriesIndex(seriesId)
        if (freshIdx < 0) return

        var products = []
        if (res.data && res.data.list && res.data.list.length > 0) {
          for (var i = 0; i < res.data.list.length; i++) {
            var p = res.data.list[i]
            products.push({
              id: p.id,
              name: p.title || '',
              img: p.coverImage || (p.picture && p.picture.split(',')[0]) || ''
            })
          }
        }
        var updateData = {}
        updateData['productSeries[' + freshIdx + '].products'] = products
        updateData['productSeries[' + freshIdx + '].count'] = products.length
        if (products.length > 0) {
          updateData['expandedSeries.' + seriesId] = true
        }
        that.setData(updateData)
        // 写入实例缓存（不走 setData）
        if (!that._seriesCache) that._seriesCache = {}
        that._seriesCache['cache_' + seriesId] = products
      } else {
        app.myShowToast(res.msg)
      }
    }).catch(function() {
      app.myShowToast('加载失败')
    })
  },

  // 查找系列索引
  _findSeriesIndex(seriesId) {
    var series = this.data.productSeries
    for (var i = 0; i < series.length; i++) {
      if (series[i].id === seriesId) return i
    }
    return -1
  },

  // ===== 跳转产品详情 =====
  goProDetail(e) {
    var id = e.currentTarget.dataset.id
    wx.navigateTo({
      url: '/pages/prod/proDetail?id=' + id
    })
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function () {
    var that = this
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({ selected: 2 })
    }
    that.init()
    // 初始化实例级缓存
    if (!that._seriesCache) that._seriesCache = {}
    var isIos = that.store.data.isIos
    // 使用页面本地状态栏高度，避免依赖全局 topLift（会被 header 组件覆盖为导航栏高度）
    that.platform = { isIos: isIos }
    try {
      var windowInfo = wx.getWindowInfo()
      that.setData({
        statusBarHeight: windowInfo.statusBarHeight || 0,
      })
    } catch (e) {
      // fallback: no statusBarHeight update needed
    }
    app.checkLogin(function () {
      that.setData({ isSkeleton: false })
      // 延迟触发入场动效
      setTimeout(function() {
        that.setData({ pageReady: true })
        // 品牌故事 Tab 使用滚动触发动画
        if (that.data.activeTab === 'story') {
          that._setupStoryAnims()
        }
      }, 80)
      // 延迟计算视差偏移量（等待布局稳定）
      setTimeout(function() {
        that._calcParallaxOffsets()
      }, 600)
      // 产品 tab 已加载过数据时，静默刷新保持最新
      if (that.data.activeTab === 'products' && that.data.productsLoaded) {
        that._silentRefreshProducts()
      }
      // 品牌咨询 tab 已加载过数据时，静默刷新
      if (that.data.activeTab === 'news' && that.data.newsLoaded) {
        that._silentRefreshNews()
      }
    })
  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide: function () {
    this._cleanupStoryAnims()
  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload: function () {
    this._cleanupStoryAnims()
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function () {

  }
})