import create from '../../../utils/create'
import store from '../../../store/index'
import mrzzapi from '../../../apimrzz/mrzzapi'

create.Page(store, {
  use: ['userInfo'],

  data: {
    loading: true,
    source: '',       // "bound"=用户绑定的导购, "store"=归属门店导购
    guideList: [],
    storeGuideList: [],
    onlineStoreHint: false,
  },

  onLoad: function () {
    this._loadGuideList()
  },

  onShow: function () {
    // 如果已经加载过且有数据，不重复请求
    if (this.data.guideList.length > 0) return
    if (!this.data.loading) {
      this._loadGuideList()
    }
  },

  /**
   * 加载导购列表
   */
  _loadGuideList: function () {
    var that = this
    var openid = store.data.openid
    if (!openid) {
      that.setData({ loading: false, guideList: [] })
      return
    }

    that.setData({ loading: true, guideList: [] })

    mrzzapi.myGuide.getMyGuideList({ openid: openid }).then(function (res) {
      if (res.code == 200 && res.data) {
        var source = res.data.source || 'bound'
        var list = res.data.guideList || []

        // 根据 source 动态设置导航栏标题
        wx.setNavigationBarTitle({
          title: source === 'store' ? '门店导购' : '我的专属导购'
        })

        that.setData({
          loading: false,
          source: source,
          guideList: list,
          storeGuideList: res.data.storeGuideList || [],
          onlineStoreHint: !!res.data.onlineStoreHint,
        })
      } else {
        that.setData({ loading: false, guideList: [] })
      }
    }).catch(function () {
      that.setData({ loading: false, guideList: [] })
    })
  },

  /**
   * 拨打电话
   */
  onPhoneCall: function (e) {
    wx.makePhoneCall({
      phoneNumber: e.currentTarget.dataset.phone,
      fail: function () {}
    })
  },

  /**
   * 复制电话号码
   */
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

  /**
   * 预览企微二维码（放大查看，方便长按识别/保存）
   */
  onPreviewQrCode: function (e) {
    var url = e.currentTarget.dataset.url
    if (url) {
      wx.previewImage({
        current: url,
        urls: [url]
      })
    }
  },
})