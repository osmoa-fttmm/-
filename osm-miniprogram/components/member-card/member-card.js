import create from '../../utils/create'
import mrzzapi from '../../apimrzz/mrzzapi'

create.Component({
  properties: {
    memberInfo: {
      type: Object,
      value: null,
      observer: function (val) {
        if (!val) return
        // 仅当 levelCode 首次出现或变化时加载等级列表（防止无限循环）
        if (val.levelCode != null && val.levelCode !== '' && val.levelCode !== this._loadedLevelCode) {
          this._loadedLevelCode = val.levelCode
          this.animatePoints(val.totalPoint || 0)
          this.loadLevelList(val.levelCode)
        }
        // levelName → 铭牌样式兜底（levelCode 为空或 loadLevelList 未执行时）
        if (val.levelName && !this._loadedLevelCode) {
          var _ln = val.levelName
          var _npKey = 'shell'
          if (_ln.indexOf('黑珍珠') >= 0) { _npKey = 'black-pearl' }
          else if (_ln.indexOf('金珍珠') >= 0) { _npKey = 'gold-pearl' }
          else if (_ln.indexOf('珍珠') >= 0) { _npKey = 'pearl' }
          else if (_ln.indexOf('蚌壳') >= 0) { _npKey = 'shell' }
          this.setData({ nameplateKey: _npKey })
        }
        // nextLevelDiff 异步到达时重算进度
        if (val.nextLevelDiff && this.data.tierList.length > 0) {
          this._recalcProgress()
        }
      }
    }
  },

  data: {
    displayPoints: 0,
    progressPercent: 0,
    tierList: [],
    _curIdx: -1,
    nameplateKey: 'shell',  // 铭牌样式key: shell/pearl/gold-pearl/black-pearl
    // Lucide SVG base64 icons
    iconGem: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9IiNDNEEwOEEiIHN0cm9rZS13aWR0aD0iMS4yIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiIHN0cm9rZS1vcGFjaXR5PSIwLjciPjxwYXRoIGQ9Ik02IDNoMTJsNCA2LTEwIDEzTDIgOVoiLz48cGF0aCBkPSJNMTEgMyA4IDlsNCAxMyA0LTEzLTMtNiIvPjxwYXRoIGQ9Ik0yIDloMjAiLz48L3N2Zz4=',
    iconChevronRightGold: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9IiNDNEEwOEEiIHN0cm9rZS13aWR0aD0iMS41IiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiIHN0cm9rZS1vcGFjaXR5PSIwLjQiPjxwYXRoIGQ9Im05IDE4IDYtNi02LTYiLz48L3N2Zz4=',
  },

  methods: {
    onTapCard: function () {
      this.triggerEvent('tapCard')
    },

    // 积分数字动画（含千分位格式化）
    animatePoints: function (target) {
      if (this._pointsAnimating) return
      this._pointsAnimating = true
      var that = this
      var duration = 1400
      var startTime = Date.now()
      var step = function () {
        var elapsed = Date.now() - startTime
        var progress = Math.min(elapsed / duration, 1)
        var eased = 1 - Math.pow(1 - progress, 3)
        var current = Math.round(eased * target)
        var formatted = current.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')
        that.setData({ displayPoints: formatted })
        if (progress < 1) {
          setTimeout(step, 16)
        } else {
          that._pointsAnimating = false
        }
      }
      setTimeout(step, 800)
    },

    // 加载等级列表，动态判断是否最高等级 + 构建里程碑
    loadLevelList: function (curLevelCode) {
      var that = this
      mrzzapi.posProxy.levelList({}).then(function (res) {
        if (res.err == 0 && res.data) {
          var list = res.data.list || res.data || []
          if (!Array.isArray(list) || list.length === 0) return
          var curIdx = -1
          for (var i = 0; i < list.length; i++) {
            var code = list[i].levelCode != null ? String(list[i].levelCode) : (list[i].code != null ? String(list[i].code) : '')
            if (code === String(curLevelCode)) {
              curIdx = i
              break
            }
          }
          if (curIdx >= 0) {
            var tierLabels = ['蚌壳', '珍珠', '金珍珠', '黑珍珠']
            var tierCount = Math.min(list.length, 4)
            var tierList = []
            for (var j = 0; j < tierCount; j++) {
              var tierName = list[j].levelName || tierLabels[j] || '等级' + (j + 1)
              tierList.push({
                label: tierName,
                passed: j < curIdx,
                active: j === curIdx,
              })
            }

            var nameplateKeys = ['shell', 'pearl', 'gold-pearl', 'black-pearl']
            that.setData({
              tierList: tierList,
              _curIdx: curIdx,
              nameplateKey: nameplateKeys[curIdx] || 'shell',
            })

            // 通知父页面更新 isMaxLevel 和 grade
            that.triggerEvent('levelLoaded', {
              isMaxLevel: curIdx >= list.length - 1,
              grade: Math.min(curIdx + 1, 4),
            })

            that._recalcProgress()
          }
        }
      }).catch(function () {})
    },

    // 重算进度条 — 段内实际进度
    _recalcProgress: function () {
      var tierList = this.data.tierList
      var info = this.properties.memberInfo
      if (!tierList || tierList.length === 0 || !info) return

      var totalLevels = tierList.length
      var curIdx = this.data._curIdx
      if (curIdx < 0) return

      var percent
      if (curIdx >= totalLevels - 1 || totalLevels <= 1) {
        percent = 100
      } else {
        var segmentWidth = 100 / (totalLevels - 1)
        var basePercent = curIdx * segmentWidth
        var nextDiff = parseFloat(info.nextLevelDiff) || 0
        var totalSale = parseFloat(info.totalSaleAmount) || 0

        if (nextDiff > 0 && totalSale >= 0) {
          var nextThreshold = totalSale + nextDiff
          var curThreshold = 0
          if (curIdx > 0 && totalLevels > 1) {
            curThreshold = nextThreshold * curIdx / (curIdx + 1)
          }
          var segmentRange = nextThreshold - curThreshold
          var segmentProgress = totalSale - curThreshold
          var withinSegment = segmentRange > 0 ? segmentProgress / segmentRange : 0
          withinSegment = Math.max(0, Math.min(1, withinSegment))
          percent = Math.round(basePercent + withinSegment * segmentWidth)
        } else {
          // nextLevelDiff 尚未到达，先显示到当前节点位置
          percent = Math.round(basePercent)
        }
      }

      this.setData({ progressPercent: percent })
    },
  },
})
