import create from '../../utils/create'
import store from '../../store/index'
import mrzzapi from '../../apimrzz/mrzzapi'

create.Component(store, {
  use: ['openid'],

  properties: {
    show: {
      type: Boolean,
      value: false,
      observer: function (val) {
        this.setData({ visible: val })
        if (val) {
          this._loadGuideList()
        }
      }
    }
  },

  data: {
    visible: false,
    loading: false,
    source: '',
    guideList: [],
    storeGuideList: [],
    onlineStoreHint: false,
    loadError: '',
  },

  methods: {
    _loadGuideList: function () {
      var that = this
      var openid = store.data.openid
      if (!openid) {
        that.setData({ loading: false, guideList: [], loadError: '请先登录' })
        return
      }
      // 防止重复加载（弹窗未关闭时 observer 可能多次触发）
      if (that._loaded && that.data.guideList.length > 0) return
      that._loaded = true

      that.setData({ loading: true, guideList: [], loadError: '' })

      mrzzapi.myGuide.getMyGuideList({ openid: openid }).then(function (res) {
        if (res.code == 200 && res.data) {
          that.setData({
            loading: false,
            source: res.data.source || 'bound',
            guideList: res.data.guideList || [],
            storeGuideList: res.data.storeGuideList || [],
            onlineStoreHint: !!res.data.onlineStoreHint,
          })
        } else {
          that.setData({
            loading: false,
            loadError: (res && res.msg) || '导购信息加载失败',
          })
        }
      }).catch(function () {
        that.setData({ loading: false, loadError: '导购信息加载失败' })
      })
    },

    onClose: function () {
      var that = this
      that.setData({ visible: false })
      that.triggerEvent('close')
      // 延迟清除数据，等关闭动画完成
      setTimeout(function () {
        that.setData({
          guideList: [],
          storeGuideList: [],
          onlineStoreHint: false,
          source: '',
          loadError: '',
        })
        that._loaded = false
      }, 350)
    },

    onPhoneCall: function (e) {
      wx.makePhoneCall({
        phoneNumber: e.currentTarget.dataset.phone,
        fail: function () {}
      })
    },

    onCopyPhone: function (e) {
      wx.setClipboardData({
        data: e.currentTarget.dataset.phone,
        success: function () {
          wx.hideToast()
          wx.showToast({ title: '电话已复制', icon: 'success', duration: 1500 })
        }
      })
    },

    onAvatarError: function (e) {
      var idx = e.currentTarget.dataset.index
      var from = e.currentTarget.dataset.from
      var listKey = from === 'storeGuide' ? 'storeGuideList' : 'guideList'
      var key = listKey + '[' + idx + '].headimgurl'
      this.setData({
        [key]: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/avatars/%E4%B8%AD%E6%80%A7_1.png'
      })
    },

    onPreviewQrCode: function (e) {
      var url = e.currentTarget.dataset.url
      if (url) {
        wx.previewImage({ current: url, urls: [url] })
      }
    },
  }
})
