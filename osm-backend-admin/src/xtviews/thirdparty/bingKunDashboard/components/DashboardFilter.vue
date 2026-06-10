<template>
  <el-card class="dashboard-filter" shadow="never" :body-style="{ padding: '16px 20px' }">
    <div class="filter-row">
      <div class="filter-item">
        <span class="filter-label">时间范围：</span>
        <el-radio-group
          v-model="activeQuick"
          size="mini"
          @change="onQuickChange"
        >
          <el-radio-button label="today">今日</el-radio-button>
          <el-radio-button label="week">本周</el-radio-button>
          <el-radio-button label="month">本月</el-radio-button>
          <el-radio-button label="lastMonth">上月</el-radio-button>
          <el-radio-button label="30days">近30天</el-radio-button>
          <el-radio-button label="90days">近90天</el-radio-button>
          <el-radio-button label="custom">自定义</el-radio-button>
        </el-radio-group>
      </div>
      <div v-if="activeQuick === 'custom'" class="filter-item">
        <el-date-picker
          v-model="dateRange"
          type="daterange"
          size="mini"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          value-format="yyyy-MM-dd"
          @change="onDateRangeChange"
        />
      </div>
      <div class="filter-item">
        <span class="filter-label">门店：</span>
        <el-select
          v-model="storeId"
          size="mini"
          filterable
          remote
          clearable
          reserve-keyword
          placeholder="请输入门店关键字"
          :remote-method="remoteSearchStore"
          :loading="storeLoading"
          style="width: 200px"
          @change="onFilterChange"
        >
          <el-option
            v-for="item in storeList"
            :key="item.id"
            :label="item.name"
            :value="item.id"
          />
        </el-select>
      </div>
      <div class="filter-item org-filter">
        <span class="filter-label">组织架构：</span>
        <el-select
          v-model="orgForm.sortBrand"
          size="mini"
          placeholder="品牌"
          clearable
          style="width: 110px"
          @change="onOrgChange($event, 'sortChannelList', 2)"
        >
          <el-option
            v-for="ele in sortBrandList"
            :key="ele.id"
            :label="ele.sortName"
            :value="ele.id"
          />
        </el-select>
        <el-select
          v-model="orgForm.sortChannel"
          size="mini"
          placeholder="渠道"
          clearable
          style="width: 110px"
          @change="onOrgChange($event, 'sortRegionList', 3)"
        >
          <el-option
            v-for="ele in sortChannelList"
            :key="ele.id"
            :label="ele.sortName"
            :value="ele.id"
          />
        </el-select>
        <el-select
          v-model="orgForm.sortRegion"
          size="mini"
          placeholder="大区"
          clearable
          style="width: 110px"
          @change="onOrgChange($event, 'sortProvinceList', 4)"
        >
          <el-option
            v-for="ele in sortRegionList"
            :key="ele.id"
            :label="ele.sortName"
            :value="ele.id"
          />
        </el-select>
        <el-select
          v-model="orgForm.sortProvince"
          size="mini"
          placeholder="省份"
          clearable
          style="width: 110px"
          @change="onOrgChange($event, 'sortCityGroupList', 5)"
        >
          <el-option
            v-for="ele in sortProvinceList"
            :key="ele.id"
            :label="ele.sortName"
            :value="ele.id"
          />
        </el-select>
      </div>
      <!-- V2 slot: 页面级额外筛选项 -->
      <slot name="extra-filters" />
      <div class="filter-item" style="margin-left: auto">
        <el-button type="primary" size="mini" @click="onSearch">查询</el-button>
        <el-button size="mini" @click="onReset">重置</el-button>
        <slot name="action-buttons" />
      </div>
    </div>
  </el-card>
</template>

<script>
var moment = require('moment')
import subapi from '@/api/subapi'

export default {
  name: 'DashboardFilter',
  props: {
    // 是否显示额外筛选项（如单据类型）
    extraFilters: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      activeQuick: 'month',
      dateRange: [],
      storeId: '',
      storeList: [],
      storeLoading: false,
      orgForm: {
        sortBrand: '',
        sortChannel: '',
        sortRegion: '',
        sortProvince: ''
      },
      sortBrandList: [],
      sortChannelList: [],
      sortRegionList: [],
      sortProvinceList: [],
      sortCityGroupList: [],
      departmentList: [],
      departmentLevelValue: ''
    }
  },
  created() {
    this.initFromQuery()
    this.getTree()
  },
  methods: {
    initFromQuery() {
      const { startTime, endTime, storeId, quick } = this.$route.query
      if (quick) {
        this.activeQuick = quick
      }
      if (startTime && endTime) {
        this.activeQuick = 'custom'
        // URL 中可能含时分秒后缀，截取纯日期给 date-picker
        this.dateRange = [startTime.substring(0, 10), endTime.substring(0, 10)]
      }
      if (storeId) {
        this.storeId = storeId
      }
    },
    getDateRange() {
      const now = moment()
      let startTime = ''
      let endTime = ''
      switch (this.activeQuick) {
        case 'today':
          startTime = now.format('YYYY-MM-DD')
          endTime = now.format('YYYY-MM-DD')
          break
        case 'week':
          startTime = now.startOf('week').format('YYYY-MM-DD')
          endTime = now.endOf('week').format('YYYY-MM-DD')
          break
        case 'month':
          startTime = now.startOf('month').format('YYYY-MM-DD')
          endTime = now.endOf('month').format('YYYY-MM-DD')
          break
        case 'lastMonth':
          startTime = now.subtract(1, 'month').startOf('month').format('YYYY-MM-DD')
          endTime = moment().subtract(1, 'month').endOf('month').format('YYYY-MM-DD')
          break
        case '30days':
          startTime = now.subtract(29, 'days').format('YYYY-MM-DD')
          endTime = moment().format('YYYY-MM-DD')
          break
        case '90days':
          startTime = now.subtract(89, 'days').format('YYYY-MM-DD')
          endTime = moment().format('YYYY-MM-DD')
          break
        case 'custom':
          if (this.dateRange && this.dateRange.length === 2) {
            startTime = this.dateRange[0]
            endTime = this.dateRange[1]
          }
          break
      }
      return { startTime, endTime }
    },
    getFilterParams() {
      const { startTime, endTime } = this.getDateRange()
      // endTime 补全时分秒，确保 <= 比较能覆盖当天全部数据
      // （doc_date 字段存储 'YYYY-MM-DD HH:mm:ss' 格式，纯日期 <= 比较会遗漏当天记录）
      const params = {
        startTime: startTime ? startTime + ' 00:00:00' : '',
        endTime: endTime ? endTime + ' 23:59:59' : ''
      }
      if (this.storeId) {
        params.storeId = this.storeId
      }
      if (this.departmentList.length > 0) {
        params.departmentList = this.departmentList
        params.departmentLevelValue = this.departmentLevelValue
      }
      return params
    },
    onQuickChange() {
      if (this.activeQuick !== 'custom') {
        this.dateRange = []
        this.onFilterChange()
      }
    },
    onDateRangeChange() {
      this.onFilterChange()
    },
    onFilterChange() {
      const params = this.getFilterParams()
      // 先触发事件，确保父组件能收到
      this.$emit('filter-change', params)
      // 同步到 URL（纯日期，不带时分秒，保持 URL 简洁）
      const { startTime, endTime } = this.getDateRange()
      const urlQuery = { ...params, startTime, endTime, quick: this.activeQuick }
      const result = this.$router.replace({
        query: {
          ...this.$route.query,
          ...urlQuery
        }
      })
      if (result && result.catch) result.catch(() => {})
    },
    onSearch() {
      this.onFilterChange()
    },
    onReset() {
      this.activeQuick = 'month'
      this.dateRange = []
      this.storeId = ''
      this.orgForm = {
        sortBrand: '',
        sortChannel: '',
        sortRegion: '',
        sortProvince: ''
      }
      this.departmentList = []
      this.departmentLevelValue = ''
      this.sortChannelList = []
      this.sortRegionList = []
      this.sortProvinceList = []
      this.sortCityGroupList = []
      this.onFilterChange()
    },
    remoteSearchStore(name) {
      if (!name) {
        this.storeList = []
        return
      }
      this.storeLoading = true
      subapi._w.activityManage
        .getStoreList({ currpage: 1, name, pagesize: 1000 })
        .then(res => {
          if (res.err === 0) {
            this.storeList = res.data.list || []
          }
          this.storeLoading = false
        })
        .catch(err => {
          this.$message.error(err.message || '搜索门店失败')
          this.storeLoading = false
        })
    },
    getTree() {
      subapi._w.storeManage.getTreeStoreSort().then(res => {
        if (res.err === 0 && res.data && res.data[0]) {
          const arr = this.parseTree(res.data)
          this.sortBrandList = arr[0].children && arr[0].children.length > 0 ? arr[0].children : []
        }
      })
    },
    parseTree(source) {
      for (const key in source) {
        if (source[key].type === '8') {
          delete source[key].children
        }
        if (source[key].children) {
          this.parseTree(source[key].children)
        }
      }
      return source
    },
    onOrgChange(parentId, listName, level) {
      // 清理下级选项
      const hierarchy = ['sortChannelList', 'sortRegionList', 'sortProvinceList', 'sortCityGroupList']
      const idx = hierarchy.indexOf(listName)
      if (idx >= 0) {
        for (let i = idx; i < hierarchy.length; i++) {
          this[hierarchy[i]] = []
        }
      }
      // 清理下级已选值
      const formKeys = ['sortChannel', 'sortRegion', 'sortProvince']
      const formIdx = formKeys.indexOf(listName.replace('List', '').replace('sort', 'sort'))
      if (level >= 3) this.orgForm.sortChannel = ''
      if (level >= 3) this.orgForm.sortRegion = ''
      if (level >= 4) this.orgForm.sortProvince = ''

      if (parentId) {
        this.departmentList = [parentId]
        this.departmentLevelValue = level
        subapi._w.storeManage.getOtherList({ parentId }).then(res => {
          if (res.err === 0) {
            this[listName] = res.data.list || []
          }
        })
      } else {
        this.departmentList = []
        this.departmentLevelValue = ''
      }
      this.onFilterChange()
    }
  }
}
</script>

<style lang="scss" scoped>
.dashboard-filter {
  margin-bottom: 16px;
  border-radius: 4px;

  .filter-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 12px;
  }

  .filter-item {
    display: flex;
    align-items: center;
    margin-bottom: 4px;
  }

  .filter-label {
    font-size: 13px;
    color: #606266;
    white-space: nowrap;
    margin-right: 6px;
  }

  .org-filter {
    gap: 4px;
  }
}
</style>
