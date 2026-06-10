import create from '../../utils/create'
import mrzzapi from '../../apimrzz/mrzzapi'

create.Component({
  properties: {
    show: {
      type: Boolean,
      value: false,
      observer: function (val) {
        this.setData({ visible: val })
        if (val && this.data.storeId) {
          this._loadStoreDetail(this.data.storeId)
        }
      }
    },
    storeId: {
      type: String,
      value: '',
      observer: function (val) {
        if (val && this.data.visible) {
          this._loadStoreDetail(val)
        }
      }
    }
  },

  data: {
    visible: false,
    storeDetailInfo: null,
    baList: [],
    baLoading: false,
    routeLoading: false,
    loadError: '',
  },

  methods: {
    /**
     * 加载门店详情和导购列表
     * @param {string} storeId - 门店 ID
     */
    _loadStoreDetail: function (storeId) {
      var that = this
      if (!storeId) return
      // 防止重复加载同一门店（弹窗未关闭时 observer 可能多次触发）
      if (that._lastLoadedStoreId === storeId && that.data.storeDetailInfo) return
      that._lastLoadedStoreId = storeId

      that.setData({
        baLoading: true,
        baList: [],
        storeDetailInfo: null,
        loadError: '',
      })

      mrzzapi.nearbyStore.getStoreDetail({ storeId: storeId }).then(function (res) {
        if (res.code == 200 && res.data) {
          var storeData = res.data
          var clerkList = storeData.clerkList || []
          // is_offline=2 表示非实际专柜，不提供导航
          if (storeData.is_offline == 2) {
            storeData.canNavigate = false
          }
          that.setData({
            storeDetailInfo: storeData,
            baList: clerkList,
            baLoading: false,
          })
        } else {
          var msg = (res && res.msg) || ''
          // 将后端技术性消息转为友好提示
          if (msg === '门店不存在' || !msg) {
            msg = '该门店信息暂不可用'
          }
          that.setData({
            baLoading: false,
            loadError: msg,
          })
        }
      }).catch(function () {
        that.setData({ baLoading: false, loadError: '网络异常，请稍后再试' })
      })
    },

    /**
     * 关闭弹窗
     */
    onClose: function () {
      var that = this
      that.setData({ visible: false })
      that.triggerEvent('close')
      // 延迟清除数据，等关闭动画完成
      setTimeout(function () {
        that.setData({
          baList: [],
          storeDetailInfo: null,
          routeLoading: false,
          loadError: '',
        })
        that._lastLoadedStoreId = ''
      }, 350)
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

    /**
     * 复制地址（长按触发）
     */
    onCopyAddress: function () {
      var info = this.data.storeDetailInfo
      if (info && info.address) {
        wx.setClipboardData({
          data: info.address,
          success: function () {
            wx.hideToast()
            wx.showToast({ title: '地址已复制', icon: 'success', duration: 1500 })
          }
        })
      }
    },

    /**
     * 预览企微二维码（放大查看，方便长按识别）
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

    onAvatarError: function (e) {
      var idx = e.currentTarget.dataset.index
      var key = 'baList[' + idx + '].fansInfo.headimgurl'
      this.setData({
        [key]: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/avatars/%E4%B8%AD%E6%80%A7_1.png'
      })
    },

    /**
     * 导航到门店（调起原生地图）
     */
    onRoutePlan: function () {
      var that = this
      var info = that.data.storeDetailInfo
      if (!info || that.data.routeLoading) return
      // 后端标记不可导航时，前端也拦截
      if (info.canNavigate === false) {
        wx.showToast({ title: info.statusTip || '该门店暂不支持导航', icon: 'none' })
        return
      }
      that.setData({ routeLoading: true })
      wx.openLocation({
        latitude: Number(info.latitude) || Number(info.lat) || 0,
        longitude: Number(info.longitude) || Number(info.lng) || 0,
        name: info.name || '',
        address: info.address || '',
        complete: function () {
          that.setData({ routeLoading: false })
        }
      })
    },
  }
})
