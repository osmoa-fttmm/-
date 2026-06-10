import create from '../../../utils/create'
import store from '../../../store/index'
import mrzzapi from '../../../apimrzz/mrzzapi'

const app = getApp()

create.Page(store, {
  use: ['userInfo'],

  data: {
    isSkeleton: true,
    pageReady: false,
    // 分页
    page: 1,
    limit: 15,
    totalPage: 1,
    totalCount: 0,
    isLastPages: false,
    list: [],
    // 搜索
    keyword: '',
    // 钻取状态
    drillFrom: '',
    drillTitle: '',
    drillRfmType: '',
    // 筛选值
    levelCode: '',
    amountRange: '',
    lastShopDays: '',
    birthMonth: '',
    gender: '',
    shopYear: '',
    shopMonth: '',
    shopDateStart: '',
    shopDateEnd: '',
    // 筛选选项
    levelOptions: [
      { text: '蚌壳会员', value: 'CT0001' },
      { text: '珍珠会员', value: 'CT0002' },
      { text: '金珍珠会员', value: 'CT0003' },
      { text: '黑珍珠会员', value: 'CT1026' }
    ],
    amountOptions: [
      { text: '0-500元', value: '0-500' },
      { text: '500-2000元', value: '500-2000' },
      { text: '2000-5000元', value: '2000-5000' },
      { text: '5000元以上', value: '5000-999999' }
    ],
    lastShopOptions: [
      { text: '近7天', value: '7' },
      { text: '近30天', value: '30' },
      { text: '近90天', value: '90' },
      { text: '超90天未消费', value: '-90' }
    ],
    birthMonthOptions: [
      { text: '1月', value: '01' },
      { text: '2月', value: '02' },
      { text: '3月', value: '03' },
      { text: '4月', value: '04' },
      { text: '5月', value: '05' },
      { text: '6月', value: '06' },
      { text: '7月', value: '07' },
      { text: '8月', value: '08' },
      { text: '9月', value: '09' },
      { text: '10月', value: '10' },
      { text: '11月', value: '11' },
      { text: '12月', value: '12' }
    ],
    genderOptions: [
      { text: '男', value: 'M' },
      { text: '女', value: 'F' }
    ],
    shopYearOptions: [
      { text: '2026年', value: '2026' },
      { text: '2025年', value: '2025' },
      { text: '2024年', value: '2024' },
      { text: '2023年', value: '2023' },
      { text: '2022年', value: '2022' }
    ],
    shopMonthOptions: [
      { text: '1月', value: '01' },
      { text: '2月', value: '02' },
      { text: '3月', value: '03' },
      { text: '4月', value: '04' },
      { text: '5月', value: '05' },
      { text: '6月', value: '06' },
      { text: '7月', value: '07' },
      { text: '8月', value: '08' },
      { text: '9月', value: '09' },
      { text: '10月', value: '10' },
      { text: '11月', value: '11' },
      { text: '12月', value: '12' }
    ],
    // chip 激活状态显示文字
    activeFilterLabels: {
      level: '', amount: '', lastShop: '', birthMonth: '', gender: '',
      shopYear: '', shopMonth: '', shopDate: ''
    },
    // popup
    showPopup: false,
    popupTitle: '',
    popupType: '',
    popupOptions: [],
    popupTempValue: '',
    // 日期筛选 popup
    showDatePopup: false,
    // FAQ popup
    showFaqPopup: false,
    dateTempStart: '',
    dateTempEnd: '',
    // 排序
    sortField: 'last_shop_time',
    sortOrder: 'desc',
    sortIdx: 0,
    // 加载锁
    isLoading: false,
    // 标签筛选相关
    tagTreeLoaded: false,
    tagTree: [],             // 标签树数据 [{id, name, selectMode, tags: [{id, name}]}]
    selectedTagIds: [],      // 已选标签ID列表
    showTagPopup: false,     // 标签筛选弹窗
    tempSelectedTagIds: []   // 弹窗中临时选中的标签
  },

  // 获取消费者列表
  getList() {
    var that = this
    var odata = {
      store_id: that.store.data.userInfo.storeId,
      page: that.data.page,
      limit: that.data.limit,
      sort_field: that.data.sortField,
      sort_order: that.data.sortOrder
    }
    if (that.data.keyword) odata.keyword = that.data.keyword
    if (that.data.levelCode) odata.level_code = that.data.levelCode
    if (that.data.amountRange) {
      var arr = that.data.amountRange.split('-')
      odata.amount_min = arr[0]
      odata.amount_max = arr[1]
    }
    if (that.data.lastShopDays) odata.last_shop_days = that.data.lastShopDays
    if (that.data.birthMonth) odata.birth_month = that.data.birthMonth
    if (that.data.gender) odata.gender = that.data.gender
    if (that.data.shopYear) odata.shop_year = that.data.shopYear
    if (that.data.shopMonth) odata.shop_month = that.data.shopMonth
    if (that.data.shopDateStart) {
      odata.shop_date_start = that.data.shopDateStart
      odata.shop_date_end = that.data.shopDateEnd
    }
    if (that.data.drillRfmType) odata.rfm_type = that.data.drillRfmType
    if (that.data.selectedTagIds && that.data.selectedTagIds.length > 0) {
      odata.tag_ids = that.data.selectedTagIds
    }

    if (that.data.page == 1 && !that.data.isSkeleton) {
      wx.showLoading({ title: '加载中', mask: true })
    }

    mrzzapi.storeConsumer.getList(odata).then(function (res) {
      if (res.code == 200) {
        var prevList = that.data.page == 1 ? [] : that.data.list
        var newItems = (res.data.list || []).map(function (item, i) {
          item._delay = (i * 60) + 'ms'
          return item
        })
        var newList = prevList.concat(newItems)

        var updates = {
          list: newList,
          totalPage: res.data.totalPage || 1,
          totalCount: res.data.totalCount || 0,
          isLastPages: that.data.page >= (res.data.totalPage || 1),
          isSkeleton: false
        }
        that.setData(updates)
        setTimeout(function () {
          that.setData({ pageReady: true })
        }, 80)
      } else {
        that.setData({ isSkeleton: false })
        wx.showToast({ title: res.msg || '加载失败', icon: 'none' })
      }
      if (that.data.page == 1 && !that.data.isSkeleton) wx.hideLoading()
      wx.stopPullDownRefresh()
      that.setData({ isLoading: false })
    }).catch(function () {
      if (that.data.page == 1 && !that.data.isSkeleton) wx.hideLoading()
      wx.stopPullDownRefresh()
      that.setData({ isSkeleton: false, isLoading: false })
    })
  },

  // 动态加载 POS 等级列表（含缓存锁，避免重复请求）
  loadLevelOptions() {
    var that = this
    if (that._levelOptionsLoaded) return
    mrzzapi.posProxy.levelList({}).then(function (res) {
      if (res.err == 0 && res.data) {
        var list = res.data.list || res.data || []
        if (Array.isArray(list) && list.length > 0) {
          var options = list.map(function (item) {
            return { text: item.levelName || item.name, value: item.levelCode || item.code }
          })
          that.setData({ levelOptions: options })
          that._levelOptionsLoaded = true
        }
      }
    }).catch(function () {
      // 加载失败使用默认硬编码选项，不锁定，下次仍可重试
    })
  },

  // 搜索 — 输入实时同步 keyword（不触发请求）
  // Bug 4 修复：keyword 从非空变为空（用户全部删除）时，等价于点 X 清空
  onSearchInput(e) {
    var newVal = e.detail.value || ''
    var prevVal = this.data.keyword || ''
    if (prevVal && !newVal) {
      var that = this
      this.setData({ keyword: '', page: 1, list: [], pageReady: false }, function () {
        that.getList()
      })
      return
    }
    this.setData({ keyword: newVal })
  },

  // 搜索 — 键盘 search 键确认触发查询（keyword 已在 onSearchInput 同步）
  onSearch() {
    this.setData({ page: 1, list: [], pageReady: false })
    this.getList()
  },

  onSearchClear() {
    this.setData({ keyword: '', page: 1, list: [], pageReady: false })
    this.getList()
  },

  // ==================== Chip 筛选 Popup ====================

  showFilterPopup(e) {
    var type = e.currentTarget.dataset.type
    var title = ''
    var options = []
    var currentVal = ''

    if (type === 'level') {
      title = '会员等级'
      options = this.data.levelOptions
      currentVal = this.data.levelCode
    } else if (type === 'amount') {
      title = '消费金额'
      options = this.data.amountOptions
      currentVal = this.data.amountRange
    } else if (type === 'lastShop') {
      title = '最后消费'
      options = this.data.lastShopOptions
      currentVal = this.data.lastShopDays
    } else if (type === 'birthMonth') {
      title = '生日月'
      options = this.data.birthMonthOptions
      currentVal = this.data.birthMonth
    } else if (type === 'gender') {
      title = '性别'
      options = this.data.genderOptions
      currentVal = this.data.gender
    } else if (type === 'shopYear') {
      title = '消费年份'
      options = this.data.shopYearOptions
      currentVal = this.data.shopYear
    } else if (type === 'shopMonth') {
      title = '消费月份'
      options = this.data.shopMonthOptions
      currentVal = this.data.shopMonth
    }

    this.setData({
      showPopup: true,
      popupTitle: title,
      popupType: type,
      popupOptions: options,
      popupTempValue: currentVal
    })
  },

  selectPopupOption(e) {
    this.setData({ popupTempValue: e.currentTarget.dataset.value })
  },

  resetPopup() {
    this.setData({ popupTempValue: '' })
  },

  confirmPopup() {
    var type = this.data.popupType
    var val = this.data.popupTempValue
    var labels = this.data.activeFilterLabels
    var updates = { showPopup: false, page: 1, list: [], pageReady: false }

    // 查找选中的文字标签
    var selectedText = ''
    if (val) {
      var opts = this.data.popupOptions
      for (var i = 0; i < opts.length; i++) {
        if (opts[i].value === val) { selectedText = opts[i].text; break }
      }
    }

    if (type === 'level') {
      updates.levelCode = val
      labels.level = selectedText
    } else if (type === 'amount') {
      updates.amountRange = val
      labels.amount = selectedText
    } else if (type === 'lastShop') {
      updates.lastShopDays = val
      labels.lastShop = selectedText
    } else if (type === 'birthMonth') {
      updates.birthMonth = val
      labels.birthMonth = selectedText
    } else if (type === 'gender') {
      updates.gender = val
      labels.gender = selectedText
    } else if (type === 'shopYear') {
      updates.shopYear = val
      labels.shopYear = selectedText
    } else if (type === 'shopMonth') {
      updates.shopMonth = val
      labels.shopMonth = selectedText
    }

    updates.activeFilterLabels = labels
    this.setData(updates)
    this.getList()
  },

  closePopup() {
    this.setData({ showPopup: false })
  },

  clearFilter(e) {
    var type = e.currentTarget.dataset.type
    var labels = this.data.activeFilterLabels
    var updates = { page: 1, list: [], pageReady: false }

    if (type === 'level') {
      updates.levelCode = ''
      labels.level = ''
    } else if (type === 'amount') {
      updates.amountRange = ''
      labels.amount = ''
    } else if (type === 'lastShop') {
      updates.lastShopDays = ''
      labels.lastShop = ''
    } else if (type === 'birthMonth') {
      updates.birthMonth = ''
      labels.birthMonth = ''
    } else if (type === 'gender') {
      updates.gender = ''
      labels.gender = ''
    } else if (type === 'shopYear') {
      updates.shopYear = ''
      labels.shopYear = ''
    } else if (type === 'shopMonth') {
      updates.shopMonth = ''
      labels.shopMonth = ''
    } else if (type === 'shopDate') {
      updates.shopDateStart = ''
      updates.shopDateEnd = ''
      labels.shopDate = ''
    }

    updates.activeFilterLabels = labels
    this.setData(updates)
    this.getList()
  },

  // ==================== 标签筛选 ====================

  // 加载标签树
  loadTagTree() {
    var that = this
    if (that.data.tagTreeLoaded) return
    var storeId = that.store.data.userInfo.storeId
    mrzzapi.storeConsumer.getTagTree({ store_id: storeId }).then(function (res) {
      if (res.code == 200 && Array.isArray(res.data)) {
        that.setData({ tagTree: res.data, tagTreeLoaded: true })
      }
    }).catch(function () {
      // 加载失败静默处理
    })
  },

  // 点击标签 Chip 打开弹窗
  onTagChipTap() {
    // 打开弹窗时将已选标签拷贝到临时选中列表
    this.setData({
      showTagPopup: true,
      tempSelectedTagIds: this.data.selectedTagIds.slice()
    })
  },

  // 关闭标签弹窗
  onTagPopupClose() {
    this.setData({ showTagPopup: false })
  },

  // 在弹窗中选/取消标签
  onTagSelect(e) {
    var tagId = e.currentTarget.dataset.tagId
    var groupId = e.currentTarget.dataset.groupId
    var selectMode = e.currentTarget.dataset.selectMode
    var tempIds = this.data.tempSelectedTagIds.slice()

    var idx = tempIds.indexOf(tagId)
    if (idx > -1) {
      // 取消选中
      tempIds.splice(idx, 1)
    } else {
      if (selectMode === 'single') {
        // 单选模式：先移除同组已选标签
        var tagTree = this.data.tagTree
        for (var i = 0; i < tagTree.length; i++) {
          if (tagTree[i].id === groupId) {
            var groupTags = tagTree[i].tags
            for (var j = 0; j < groupTags.length; j++) {
              var existIdx = tempIds.indexOf(groupTags[j].id)
              if (existIdx > -1) {
                tempIds.splice(existIdx, 1)
              }
            }
            break
          }
        }
      }
      tempIds.push(tagId)
    }

    this.setData({ tempSelectedTagIds: tempIds })
  },

  // 确认标签筛选
  onTagFilterConfirm() {
    this.setData({
      showTagPopup: false,
      selectedTagIds: this.data.tempSelectedTagIds.slice(),
      page: 1,
      list: [],
      pageReady: false
    })
    this.getList()
  },

  // 重置标签筛选
  onTagFilterReset() {
    this.setData({ tempSelectedTagIds: [] })
  },

  // 清除标签筛选 chip（点击 chip 上的 x）
  clearTagFilter() {
    this.setData({
      selectedTagIds: [],
      tempSelectedTagIds: [],
      page: 1,
      list: [],
      pageReady: false
    })
    this.getList()
  },

  // ==================== 日期筛选 Popup ====================

  showDateFilter() {
    this.setData({
      showDatePopup: true,
      dateTempStart: this.data.shopDateStart,
      dateTempEnd: this.data.shopDateEnd
    })
  },

  onDateStartChange(e) {
    this.setData({ dateTempStart: e.detail.value })
  },

  onDateEndChange(e) {
    this.setData({ dateTempEnd: e.detail.value })
  },

  resetDatePopup() {
    this.setData({ dateTempStart: '', dateTempEnd: '' })
  },

  confirmDatePopup() {
    var start = this.data.dateTempStart
    var end = this.data.dateTempEnd
    if (start && !end) {
      end = start
    }
    if (!start) {
      this.setData({ showDatePopup: false })
      return
    }
    var labels = this.data.activeFilterLabels
    labels.shopDate = start + '~' + end
    this.setData({
      showDatePopup: false,
      shopDateStart: start,
      shopDateEnd: end,
      activeFilterLabels: labels,
      page: 1,
      list: [],
      pageReady: false
    })
    this.getList()
  },

  closeDatePopup() {
    this.setData({ showDatePopup: false })
  },

  // ==================== FAQ ====================

  showSyncFaq() {
    this.setData({ showFaqPopup: true })
  },

  closeFaqPopup() {
    this.setData({ showFaqPopup: false })
  },

  // ==================== 排序 ====================

  changeSort(e) {
    var idx = parseInt(e.currentTarget.dataset.idx)
    var sorts = [
      { field: 'last_shop_time', order: 'desc' },
      { field: 'total_sale_amount', order: 'desc' },
      { field: 'join_date_str', order: 'desc' }
    ]
    var that = this
    // Bug 4 修复：用 setData 回调保证 sortField/keyword 等已落盘后再发请求
    this.setData({
      sortIdx: idx,
      sortField: sorts[idx].field,
      sortOrder: sorts[idx].order,
      page: 1,
      list: [],
      pageReady: false
    }, function () {
      that.getList()
    })
  },

  // ==================== 操作 ====================

  goDetail(e) {
    var ds = e.currentTarget.dataset
    wx.navigateTo({
      url: '/packagePerson/pages/index/customerDetail?member_code=' + (ds.memberCode || '') + '&from=store'
    })
  },

  // 跳转数据分析页
  goAnalytics() {
    wx.navigateTo({
      url: '/packagePerson/pages/index/memberAnalytics'
    })
  },

  // ==================== 钻取相关 ====================

  // 清除钻取筛选，恢复默认状态
  clearDrill() {
    var labels = this.data.activeFilterLabels
    labels.level = ''
    labels.amount = ''
    labels.lastShop = ''
    labels.birthMonth = ''
    labels.gender = ''
    this.setData({
      drillFrom: '',
      drillTitle: '',
      drillRfmType: '',
      levelCode: '',
      amountRange: '',
      lastShopDays: '',
      birthMonth: '',
      gender: '',
      selectedTagIds: [],
      tempSelectedTagIds: [],
      activeFilterLabels: labels,
      page: 1,
      list: [],
      pageReady: false
    })
    this.getList()
  },

  // ==================== 生命周期 ====================

  onLoad(options) {
    // 首屏标记：onShow 不再无条件全量刷新，仅 onLoad 末尾触发首次 getList
    this._firstShow = true
    this._needRefresh = false
    this._levelOptionsLoaded = false

    options = options || {}

    // 钻取语义 = 覆盖：检测到任何钻取 query 时，先重置所有筛选字段，
    // 避免上一轮残留筛选与本轮钻取叠加（Bug 2）
    var hasDrillQuery = !!(options.drillFrom || options.drillTitle || options.rfm_type ||
      options.level_code || options.amount_min || options.last_shop_days ||
      options.gender || options.birth_month)

    if (hasDrillQuery) {
      this.setData({
        keyword: '',
        drillFrom: '',
        drillTitle: '',
        drillRfmType: '',
        levelCode: '',
        amountRange: '',
        lastShopDays: '',
        birthMonth: '',
        gender: '',
        shopYear: '',
        shopMonth: '',
        shopDateStart: '',
        shopDateEnd: '',
        selectedTagIds: [],
        tempSelectedTagIds: [],
        activeFilterLabels: {
          level: '', amount: '', lastShop: '', birthMonth: '', gender: '',
          shopYear: '', shopMonth: '', shopDate: ''
        }
      })
    }

    var updates = {}
    var labels = {
      level: '', amount: '', lastShop: '', birthMonth: '', gender: '',
      shopYear: '', shopMonth: '', shopDate: ''
    }

    // 标记钻取来源
    if (options.drillFrom) {
      updates.drillFrom = options.drillFrom
    }
    if (options.drillTitle) {
      updates.drillTitle = options.drillTitle
    }

    // RFM 类型 (传递给后端的特殊参数)
    if (options.rfm_type) {
      updates.drillRfmType = options.rfm_type
    }

    // 会员等级
    if (options.level_code) {
      updates.levelCode = options.level_code
      // 查找对应文字
      var lOpts = this.data.levelOptions
      for (var i = 0; i < lOpts.length; i++) {
        if (lOpts[i].value === options.level_code) {
          labels.level = lOpts[i].text
          break
        }
      }
    }

    // 消费金额区间
    if (options.amount_min) {
      var amountRange = options.amount_min + '-' + (options.amount_max || '999999')
      updates.amountRange = amountRange
      var aOpts = this.data.amountOptions
      for (var j = 0; j < aOpts.length; j++) {
        if (aOpts[j].value === amountRange) {
          labels.amount = aOpts[j].text
          break
        }
      }
      if (!labels.amount) {
        labels.amount = options.amount_min + '-' + (options.amount_max || '') + '元'
      }
    }

    // 最后消费天数
    if (options.last_shop_days) {
      updates.lastShopDays = options.last_shop_days
      var sOpts = this.data.lastShopOptions
      for (var k = 0; k < sOpts.length; k++) {
        if (sOpts[k].value === options.last_shop_days) {
          labels.lastShop = sOpts[k].text
          break
        }
      }
      if (!labels.lastShop) {
        var days = parseInt(options.last_shop_days)
        if (days < 0) {
          labels.lastShop = '超' + Math.abs(days) + '天未消费'
        } else {
          labels.lastShop = '近' + days + '天'
        }
      }
    }

    // 性别
    if (options.gender) {
      updates.gender = options.gender
      labels.gender = options.gender === 'F' ? '女' : '男'
    }

    // 生日月
    if (options.birth_month) {
      updates.birthMonth = options.birth_month
      labels.birthMonth = parseInt(options.birth_month) + '月'
    }

    updates.activeFilterLabels = labels
    var that = this
    this.setData(updates, function () {
      // 首次加载：确保 setData 落盘后再发请求，避免钻取参数尚未生效
      app.checkLogin(function () {
        that.getList()
        that.loadLevelOptions()
        that.loadTagTree()
        that._firstShow = false
      })
    })
  },

  onShow() {
    // Bug 1 修复：首屏由 onLoad 触发；后续 onShow 仅在被显式标记 _needRefresh 时刷新
    if (this._firstShow) return
    if (!this._needRefresh) return
    this._needRefresh = false
    var that = this
    app.checkLogin(function () {
      that.setData({ page: 1, list: [], pageReady: false })
      that.getList()
      that.loadLevelOptions()
      that.loadTagTree()
    })
  },

  onPullDownRefresh() {
    this.setData({ page: 1, list: [], pageReady: false })
    this.getList()
  },

  onReachBottom() {
    if (this.data.isLoading || this.data.page >= this.data.totalPage) return
    this.setData({ page: this.data.page + 1, isLoading: true })
    this.getList()
  },

  // 分享 — 顶部"邀请"按钮 (open-type="share") 与右上角菜单分享均触发
  // 统一返回邀请注册内容，带店员 openid + 门店 storeId 用于绑定关系
  onShareAppMessage() {
    var userInfo = this.store.data.userInfo || {}
    var openid = userInfo.openid || ''
    var storeId = userInfo.storeId || ''
    return {
      title: '邀请您成为会员，享受专属优惠',
      path: '/pages/home/index?inviteOpenid=' + openid + '&storeId=' + storeId,
      imageUrl: ''
    }
  }
})
