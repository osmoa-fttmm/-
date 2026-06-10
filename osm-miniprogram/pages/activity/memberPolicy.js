import create from '../../utils/create'
import store from '../../store/index'
var mrzzapi = require('../../apimrzz/mrzzapi')

var CN = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十']
var SECTIONS = ['section_level', 'section_benefit', 'section_point', 'section_pearl_coin', 'section_other']

create.Page(store, {
  use: ['screenHeight', 'topLift'],
  data: {
    vis: {},
    nums: {}
  },
  onLoad() {
    this.loadVisibility()
  },
  loadVisibility() {
    mrzzapi.memberPolicy.getVisibleList().then(res => {
      if (res && res.code === 1 && res.data) {
        var vis = res.data
        // 计算可见章节的自动序号
        var nums = {}
        var idx = 0
        for (var i = 0; i < SECTIONS.length; i++) {
          if (vis[SECTIONS[i]]) {
            nums[SECTIONS[i]] = CN[idx] || String(idx + 1)
            idx++
          }
        }
        this.setData({ vis: vis, nums: nums })
      }
    }).catch(function() {})
  }
})
