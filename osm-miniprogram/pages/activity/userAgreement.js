// pages/activity/userAgreement.js
// ISSUE-074：用户隐私及使用条款独立页（替代 logint 弹窗方案）
// 策略：stale-while-revalidate —— 优先渲染本地缓存，后台刷新覆盖
var subapi = require('../../api/subapi')

Page({
  data: {
    content: '',
    loading: true,
  },

  onLoad: function () {
    this.loadFromCache()
    this.fetchAndRefresh()
  },

  /** 命中即渲染；无缓存则保持 loading 态等待网络返回 */
  loadFromCache: function () {
    try {
      var cache = wx.getStorageSync('osm_privacy_content')
      if (cache && cache.content) {
        this.setData({
          content: cache.content,
          loading: false,
        })
      }
    } catch (e) {}
  },

  /** 无论缓存命中与否，均后台刷新一次，拿到最新条款 */
  fetchAndRefresh: function () {
    var that = this
    subapi.home.getPrivacy({}).then(function (res) {
      if (res.err == 0 && res.data && res.data.list && res.data.list.length > 0) {
        var raw = res.data.list[0].privacy || ''
        // 与 logint.js:150 保持一致：替换 <p> 为带样式类的 <p class="p-txt">
        var html = raw.replace(/\<p>/gi, '<p class="p-txt">')
        that.setData({
          content: html,
          loading: false,
        })
        try {
          wx.setStorageSync('osm_privacy_content', {
            content: html,
            updatedAt: Date.now(),
          })
        } catch (e) {}
      } else {
        that.setData({ loading: false })
      }
    }).catch(function () {
      // 静默失败；若已有缓存 content 则继续展示旧内容
      that.setData({ loading: false })
    })
  },

  /** 失败态点击重试 */
  onRetry: function () {
    this.setData({ loading: true })
    this.fetchAndRefresh()
  },
})
