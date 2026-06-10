<template>
  <div class="todoList_main">
    <div class="title">销量管理</div>
    <el-card class="cardbox" shadow="always" :body-style="{ padding: '20px 20px 0' }">
      <div slot="header" class="clearfix">
        <div class="header">
          <div><i class="el-icon-search"></i><span>筛选查询</span></div>
        </div>
      </div>
      <div class="xt_search">
        <div class="row">
          <div class="node">
            <div class="label">门店名称：</div>
            <div class="tbox">
              <el-select
                size="mini"
                v-model="pageOpitons.relationId"
                @change="changeStore"
                class="w100"
                filterable
                remote
                reserve-keyword
                :remote-method="remoteMethod"
                :loading="selectLoading"
                placeholder="请输入门店关键字"
                clearable
              >
                <el-option
                  v-for="ele in storeList"
                  :key="ele.id"
                  :label="ele.name"
                  :value="ele.id"
                />
              </el-select>
            </div>
          </div>
          <div class="node" :style="{ width: pageOpitons.timeType == 2 ? '630px' : '400px' }">
            <span class="label">时间周期：</span>
            <el-radio-group v-model="pageOpitons.timeType" size="mini" @change="changeType">
              <el-radio-button label="1">本月</el-radio-button>
              <el-radio-button label="3">上月</el-radio-button>
              <el-radio-button label="4">近3个月</el-radio-button>
              <el-radio-button label="2">自定义</el-radio-button>
            </el-radio-group>
            <template v-if="pageOpitons.timeType == '2'">
              <el-date-picker
                v-model="currentMonth"
                size="mini"
                @change="monthChange"
                type="monthrange"
                range-separator="至"
                start-placeholder="开始月份"
                end-placeholder="结束月份"
              />
            </template>
          </div>
          <div class="node">
            <div class="label">门店ID：</div>
            <div class="tbox">
              <el-input
                v-model="pageOpitons.offlineStoreId"
                placeholder="请输入门店ID"
                size="mini"
                clearable
              />
            </div>
          </div>
          <div class="node">
            <div class="label">组织架构：</div>
            <div>
              <el-cascader
                v-model="orgValue"
                :options="orgTreeData"
                :props="{ value: 'id', label: 'label', children: 'children', checkStrictly: true }"
                clearable
                size="mini"
                placeholder="选择组织架构"
                @change="onOrgChange"
                style="width: 400px"
              />
            </div>
          </div>
          <div class="node" style="margin-left: auto">
            <div class="label"></div>
            <div class="tbox">
              <div class="btns" style="display: flex; justify-content: flex-end">
                <el-button @click="onSearch" type="primary" size="mini">查询</el-button>
                <el-button @click="onResetSearch" size="mini">重置</el-button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </el-card>
    <el-card class="cardbox">
      <div class="table_title flex_jsb mr15">
        <span>门店销售数据列表:</span>
        <el-button type="primary" size="mini" @click="onExport">导出数据</el-button>
      </div>
      <el-table
        :data="data"
        border
        v-loading="loading"
        :header-cell-style="{ background: '#f5faf7' }"
        style="width: 100%"
        @sort-change="onSortChange"
        :default-sort="{ prop: 'totalAmountOfOfflineOrders', order: 'descending' }"
      >
        <el-table-column prop="storeName" align="center" label="门店名称" min-width="160" show-overflow-tooltip />
        <el-table-column prop="counterCode" align="center" label="门店ID" width="100" />
        <el-table-column prop="cycleTime" align="center" label="时间周期" min-width="150" />
        <el-table-column prop="salesOrders" align="center" label="线下销售单数" width="120" sortable="custom" />
        <el-table-column prop="totalAmountOfOfflineOrders" align="center" label="线下订单总额" width="140" sortable="custom">
          <template slot-scope="scope">
            <span>{{ Number(scope.row.totalAmountOfOfflineOrders || 0).toFixed(2) }}</span>
            <span
              v-if="scope.row.yoyChange !== undefined"
              class="change-tag"
              :class="scope.row.yoyChange >= 0 ? 'up' : 'down'"
            >
              {{ scope.row.yoyChange >= 0 ? '&#8593;' : '&#8595;' }}{{ Math.abs(scope.row.yoyChange).toFixed(1) }}%
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="salesCustomerUnitPrice" align="center" label="销售客单价" width="120" sortable="custom">
          <template slot-scope="scope">{{ Number(scope.row.salesCustomerUnitPrice || 0).toFixed(2) }}</template>
        </el-table-column>
        <el-table-column prop="newMemberNumber" align="center" label="新会员数量" width="110" sortable="custom" />
        <el-table-column prop="newMemberCustomerUnitPrice" align="center" label="新会员客单价" width="120">
          <template slot-scope="scope">{{ Number(scope.row.newMemberCustomerUnitPrice || 0).toFixed(2) }}</template>
        </el-table-column>
        <el-table-column prop="oldMemberNumber" align="center" label="老会员数量" width="110" />
        <el-table-column prop="oldMemberCustomerUnitPrice" align="center" label="老会员客单价" width="120">
          <template slot-scope="scope">{{ Number(scope.row.oldMemberCustomerUnitPrice || 0).toFixed(2) }}</template>
        </el-table-column>
        <el-table-column prop="nonMemberNumber" align="center" label="非会员数量" width="110" />
        <el-table-column prop="nonMemberCustomerUnitPrice" align="center" label="非会员客单价" width="120">
          <template slot-scope="scope">{{ Number(scope.row.nonMemberCustomerUnitPrice || 0).toFixed(2) }}</template>
        </el-table-column>
        <el-table-column prop="salesOfStarProducts" align="center" label="明星品销售金额" width="130" sortable="custom">
          <template slot-scope="scope">{{ Number(scope.row.salesOfStarProducts || 0).toFixed(2) }}</template>
        </el-table-column>
        <el-table-column prop="newProductSalesAmount" align="center" label="新品销售金额" width="120">
          <template slot-scope="scope">{{ Number(scope.row.newProductSalesAmount || 0).toFixed(2) }}</template>
        </el-table-column>
        <el-table-column prop="proportionOfSeriesAmount" align="center" label="在售系列占比" width="180">
          <template slot-scope="scope">
            <template v-if="Array.isArray(scope.row.proportionOfSeriesAmount)">
              <span v-for="(item, idx) in scope.row.proportionOfSeriesAmount" :key="idx">
                {{ item.seriesCode }}: {{ item.ratio }}%{{ idx < scope.row.proportionOfSeriesAmount.length - 1 ? ', ' : '' }}
              </span>
            </template>
            <template v-else>{{ scope.row.proportionOfSeriesAmount || '-' }}</template>
          </template>
        </el-table-column>
      </el-table>
      <!-- 汇总行 -->
      <div v-if="summary" class="summary-row">
        <span>合计 <b>{{ summary.storeCount }}</b> 家门店</span>
        <span style="margin-left: 20px">总销售单数：<b>{{ summary.salesOrders }}</b></span>
        <span style="margin-left: 20px">总订单金额：<b style="color: #409EFF">{{ Number(summary.totalAmountOfOfflineOrders || 0).toFixed(2) }}</b></span>
        <span style="margin-left: 20px">平均客单价：<b>{{ Number(summary.salesCustomerUnitPrice || 0).toFixed(2) }}</b></span>
      </div>
      <!-- 分页 -->
      <el-row>
        <el-col :span="24" style="text-align: right; margin: 15px 0">
          <el-pagination
            @size-change="onSizeChange"
            @current-change="onCurrentChange"
            :current-page="pageOpitons.currpage"
            :page-sizes="[20, 50, 100]"
            :page-size="pageOpitons.pagesize"
            layout="total, sizes, prev, pager, next, jumper"
            :total="total"
            background
          />
        </el-col>
      </el-row>
    </el-card>
  </div>
</template>

<script>
var moment = require('moment')
import mrzzapi from '@/api/mrzzapi'
import { mrzzExportData } from '@/utils/utils'

export default {
  data() {
    return {
      total: 0,
      data: [],
      summary: null,
      loading: false,
      currentMonth: [],
      orgTreeData: [],
      orgValue: [],
      storeList: [],
      selectLoading: false,
      pageOpitons: {
        currpage: 1,
        pagesize: 20,
        timeType: '1',
        startTime: '',
        endTime: '',
        departmentLevelValue: '',
        departmentList: [],
        relationId: '',
        offlineStoreId: '',
        sort_field: 'totalAmountOfOfflineOrders',
        sort_order: 'desc'
      }
    }
  },
  created() {
    this.loadOrgTree()
    this.getDatas()
  },
  methods: {
    getDatas() {
      this.loading = true
      const params = { ...this.pageOpitons }
      if (params.timeType === '1') {
        params.startTime = moment().startOf('month').format('YYYY-MM-DD HH:mm:ss')
        params.endTime = moment().endOf('month').format('YYYY-MM-DD HH:mm:ss')
      } else if (params.timeType === '3') {
        params.startTime = moment().subtract(1, 'month').startOf('month').format('YYYY-MM-DD HH:mm:ss')
        params.endTime = moment().subtract(1, 'month').endOf('month').format('YYYY-MM-DD HH:mm:ss')
        params.timeType = '2'
      } else if (params.timeType === '4') {
        params.startTime = moment().subtract(2, 'month').startOf('month').format('YYYY-MM-DD HH:mm:ss')
        params.endTime = moment().endOf('month').format('YYYY-MM-DD HH:mm:ss')
        params.timeType = '2'
      }
      mrzzapi.bingkunSales.storeList(params).then(res => {
        this.loading = false
        if (res.code === 1) {
          this.data = res.data.list
          this.total = res.data.total
          this.summary = res.data.summary || null
        }
      }).catch(() => {
        this.loading = false
      })
    },
    loadOrgTree() {
      mrzzapi.bingkunCommon.orgTree().then(res => {
        if (res.code === 1) {
          this.orgTreeData = res.data
        }
      })
    },
    onOrgChange(val) {
      if (val && val.length > 0) {
        this.pageOpitons.departmentLevelValue = val.length + 1
        this.pageOpitons.departmentList = [val[val.length - 1]]
      } else {
        this.pageOpitons.departmentLevelValue = ''
        this.pageOpitons.departmentList = []
      }
    },
    onSearch() {
      if (this.pageOpitons.timeType === '2' && !this.pageOpitons.startTime) {
        return this.$message.warning('请先选择时间范围')
      }
      this.pageOpitons.currpage = 1
      this.getDatas()
    },
    onResetSearch() {
      this.currentMonth = []
      this.orgValue = []
      this.pageOpitons = this.$options.data().pageOpitons
      this.getDatas()
    },
    onSortChange({ prop, order }) {
      this.pageOpitons.sort_field = prop || ''
      this.pageOpitons.sort_order = order === 'ascending' ? 'asc' : order === 'descending' ? 'desc' : ''
      this.getDatas()
    },
    onSizeChange(val) {
      this.pageOpitons.pagesize = val
      this.pageOpitons.currpage = 1
      this.getDatas()
    },
    onCurrentChange(val) {
      this.pageOpitons.currpage = val
      this.getDatas()
    },
    changeType(e) {
      if (e !== '2') {
        this.currentMonth = []
        this.pageOpitons.startTime = ''
        this.pageOpitons.endTime = ''
      }
    },
    monthChange(e) {
      if (e) {
        this.pageOpitons.startTime = moment(e[0]).startOf('month').format('YYYY-MM-DD HH:mm:ss')
        this.pageOpitons.endTime = moment(e[1]).endOf('month').format('YYYY-MM-DD HH:mm:ss')
      }
    },
    changeStore(e) {
      if (e) {
        this.orgValue = []
        this.pageOpitons.departmentLevelValue = 9
        this.pageOpitons.departmentList = [e]
      }
    },
    remoteMethod(name) {
      if (name) {
        this.selectLoading = true
        mrzzapi.bingkunStore.list({ currpage: 1, pagesize: 50, name }).then(res => {
          this.selectLoading = false
          if (res.code === 1) {
            this.storeList = res.data.list
          }
        }).catch(() => { this.selectLoading = false })
      } else {
        this.storeList = []
      }
    },
    onExport() {
      if (this.total === 0) {
        return this.$message.warning('暂无数据可导出')
      }
      mrzzExportData(this, mrzzapi.bingkunSales.export, this.pageOpitons, '门店销售数据')
    }
  }
}
</script>
<style lang="scss" scoped>
.todoList_main {
  .search {
    width: 125px;
    margin-bottom: 5px;
  }
  .search1 {
    width: 135px;
  }
  .header {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .table_title {
    font-size: 16px;
    color: #757575;
    font-weight: bold;
    margin-bottom: 10px;
  }
  .xt_search {
    .row {
      display: flex;
      flex-flow: wrap;
      align-items: center;
      .node {
        margin: 0 10px 10px;
        display: flex;
        font-size: 14px;
        align-items: center;
        .label {
          width: 130px;
          padding-right: 10px;
          flex-shrink: 0;
          text-align: right;
          box-sizing: border-box;
          white-space: nowrap;
        }
        .tbox {
          width: 180px;
        }
      }
      .node2 {
        width: 460px;
        .tbox {
          width: 360px;
        }
      }
      .node3 {
        width: 350px;
      }
      ::v-deep .el-input__inner {
        padding-left: 5px;
      }
    }
    .row2 {
      justify-content: space-between;
    }
  }
  .summary-row {
    padding: 12px 0;
    font-size: 14px;
    color: #606266;
    border-top: 1px solid #EBEEF5;
    b {
      font-weight: 600;
    }
  }
  .change-tag {
    display: inline-block;
    font-size: 11px;
    margin-left: 4px;
    padding: 0 4px;
    border-radius: 2px;
    &.up {
      color: #67C23A;
    }
    &.down {
      color: #F56C6C;
    }
  }
  ::v-deep .offlineDialog {
    height: 420px;
  }
  padding: 0 14px;
  ::v-deep .el-form-item {
    margin-bottom: 10px;
  }
  ::v-deep .el-form-item__label {
    padding: 0 0 5px;
  }
  .el-form {
    padding-bottom: 15px;
  }
}
</style>
