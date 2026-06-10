<template>
  <div class="dataReport_main">
    <el-card class="box-card">
      <div class="flex flex_jsb" style="align-items: center; margin-bottom: 15px">
        <div class="mr15">
          <span class="exportTip">时间周期：</span>
          <el-radio-group v-model="timeType" size="small">
            <el-radio-button label="0">全部</el-radio-button>
            <el-radio-button label="1">本月</el-radio-button>
            <el-radio-button label="2">自定义</el-radio-button>
          </el-radio-group>
          <template v-if="timeType == '2'">
            <el-date-picker
              v-model="dateRange"
              size="small"
              type="daterange"
              :default-time="['00:00:00', '23:59:59']"
              value-format="yyyy-MM-dd HH:mm:ss"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
            />
          </template>
        </div>
        <span>
          <el-button type="primary" size="mini" @click="searchData">查询</el-button>
          <el-button size="mini" @click="resetData">重置</el-button>
        </span>
      </div>
      <div class="table_title flex_jsb mr15">
        <span>消费记录:</span>
        <el-button type="primary" size="mini" @click="onExport">导出数据</el-button>
      </div>
      <el-table
        :data="data"
        border
        v-loading="$store.state.user.tableLoading"
        :row-class-name="setClassName"
        :header-cell-style="{ background: '#f5faf7' }"
        style="width: 100%"
      >
        <el-table-column
          prop="counterName"
          align="center"
          label="消费门店名称"
          min-width="160"
        >
        </el-table-column>
        <el-table-column
          prop="counterCode"
          align="center"
          label="消费门店ID"
          width="150"
        >
        </el-table-column>
        <el-table-column
          prop="departmentStoreName"
          align="center"
          label="所属百货门店名称"
          width="160"
        >
        </el-table-column>
        <el-table-column
          prop="departmentStoreId"
          align="center"
          label="所属百货门店名称ID"
          width="150"
        >
        </el-table-column>
        <el-table-column
          align="center"
          prop="totalAmount"
          label="消费金额"
          width="120"
        >
          <template slot-scope="scope">
            <span :style="{ color: scope.row.docType === 'SR' ? '#F56C6C' : '' }">
              {{ scope.row.docType === 'SR' ? '-' : '' }}{{ Number(scope.row.totalAmount || 0).toFixed(2) }}
            </span>
          </template>
        </el-table-column>
        <el-table-column
          align="center"
          prop="docNo"
          label="订单编号"
          min-width="160"
        >
        </el-table-column>
        <el-table-column
          align="center"
          prop="docDate"
          label="消费时间"
          width="170"
        >
        </el-table-column>
        <el-table-column prop="docType" align="center" label="单据类型" width="100">
          <template slot-scope="scope">
            <el-tag :type="scope.row.docType === 'SR' ? 'danger' : scope.row.docType === 'NS' ? 'success' : 'info'" size="mini">
              {{ mapDocType[scope.row.docType] || scope.row.docType }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column
          align="center"
          prop="awardedPoint"
          label="奖励积分"
          width="100"
        >
        </el-table-column>
        <el-table-column type="expand">
          <template slot-scope="scope">
            <el-table
              :data="scope.row.orderDetailList"
              :header-cell-style="{ background: '#f5faf7' }"
              border
              style="width: 100%"
            >
              <el-table-column
                prop="productName"
                min-width="180"
                align="center"
                label="商品名称"
              ></el-table-column>
              <el-table-column
                prop="unitCode"
                min-width="180"
                align="center"
                label="商品SKU"
              ></el-table-column>
              <el-table-column
                prop="quantity"
                min-width="180"
                align="center"
                label="销售类型"
              >
                <template slot-scope="scope">
                  {{ mapDocType[scope.row.docType] }}
                </template></el-table-column>
              <el-table-column
                prop="price"
                min-width="180"
                align="center"
                label="商品价格"
              >
                <template slot-scope="scope">
                  {{ Number(scope.row.price || 0).toFixed(2) }}
                </template>
              </el-table-column>
              <el-table-column
                prop="quantity"
                min-width="180"
                align="center"
                label="购买数量"
              ></el-table-column>
            </el-table>
          </template>
        </el-table-column>
      </el-table>
      <div v-if="data.length > 0" class="summary-row">
        <span>当前页：<b>{{ data.length }}</b> 条记录（共 {{ total }} 条）</span>
        <span style="margin-left: 20px">当前页消费金额：<b style="color: #409EFF">{{ totalAmount }}</b></span>
        <span style="margin-left: 20px">当前页平均客单价：<b>{{ avgAmount }}</b></span>
      </div>
      <!-- 分页 -->
      <el-row>
        <el-col :span="24" style="text-align: right; margin: 20px 0">
          <el-pagination
            @size-change="onSizeChange"
            @current-change="onCurrentChange"
            :current-page="pageOpitons.pageNo"
            :page-sizes="[10, 20, 30, 50, 100, 200]"
            :page-size="pageOpitons.pageSize"
            layout="total, sizes, prev, pager, next, jumper"
            :total="total"
            background
          >
          </el-pagination>
        </el-col>
      </el-row>
    </el-card>
  </div>
</template>

<script>
var moment = require('moment')
import mrzzapi from '@/api/mrzzapi'
import { mrzzExportData, formatDateTime } from '@/utils/utils'
import XtTable from '_c/XtTable/index'
export default {
  name: 'thirdparty_bingKunMembers_integral',
  props: {},
  data() {
    return {
      data: [],
      total: 0,
      currentMonth: [],
      userdetail: {},
      timeType: '0',
      dateRange: [],
      mapDocType: {
        NS: '销售',
        SR: '退货',
        PX: '积分兑换',
        PR: '积分兑换退货',
      },
      pageOpitons: {
        pageNo: 1,
        pageSize: 10,
        memberCode: '',
        start_time: '',
        end_time: '',
      },
    }
  },
  computed: {
    totalAmount() {
      return this.data.reduce((sum, item) => {
        const amt = item.docType === 'SR' ? -Number(item.totalAmount) : Number(item.totalAmount)
        return sum + amt
      }, 0).toFixed(2)
    },
    avgAmount() {
      if (this.data.length === 0) return '0.00'
      const nsCount = this.data.filter(item => item.docType === 'NS').length
      if (nsCount === 0) return '0.00'
      const nsTotal = this.data.filter(item => item.docType === 'NS').reduce((s, i) => s + Number(i.totalAmount), 0)
      return (nsTotal / nsCount).toFixed(2)
    },
  },
  created() {
    this.userdetail = this.$route.query
    this.pageOpitons.memberCode = this.userdetail.memberCode
    this.getDatas()
  },
  mounted() {},
  watch: {},
  methods: {
    setClassName({ row, rowIndex }) {
      return row.orderDetailList == null ? 'hide-expand' : ''
    },
    onSizeChange(val) {
      this.pageOpitons.pageSize = val
      this.getDatas()
    },
    onCurrentChange(val) {
      this.pageOpitons.pageNo = val
      this.getDatas()
    },
    searchData() {
      if (this.timeType === '2' && (!this.dateRange || this.dateRange.length < 2)) {
        return this.$message.warning('请先选择时间范围')
      }
      if (this.timeType === '1') {
        this.pageOpitons.start_time = moment().startOf('month').format('YYYY-MM-DD HH:mm:ss')
        this.pageOpitons.end_time = moment().endOf('month').format('YYYY-MM-DD HH:mm:ss')
      } else if (this.timeType === '2') {
        this.pageOpitons.start_time = this.dateRange[0]
        this.pageOpitons.end_time = this.dateRange[1]
      } else {
        this.pageOpitons.start_time = ''
        this.pageOpitons.end_time = ''
      }
      this.pageOpitons.pageNo = 1
      this.getDatas()
    },
    resetData() {
      this.timeType = '0'
      this.dateRange = []
      this.pageOpitons.start_time = ''
      this.pageOpitons.end_time = ''
      this.pageOpitons.pageNo = 1
      this.getDatas()
    },
    //消费记录
    getDatas() {
      this.$store.commit('user/SET_TABLELOADING', true)
      mrzzapi.bingkunMember.purchaseList(this.pageOpitons).then((res) => {
        this.$store.commit('user/SET_TABLELOADING', false)
        if (res.code === 1) {
          this.data = res.data.list
          this.data.forEach((ele) => {
            if (ele.orderDetailList && ele.orderDetailList.length > 0) {
              ele.orderDetailList.forEach((item) => {
                item.docType = ele.docType
              })
            }
          })
          this.total = res.data.total
        }
      }).catch(() => {
        this.$store.commit('user/SET_TABLELOADING', false)
      })
    },
    onExport() {
      const obj = {
        memberCode: this.userdetail.memberCode,
        start_time: this.pageOpitons.start_time || '',
        end_time: this.pageOpitons.end_time || ''
      }
      mrzzExportData(this, mrzzapi.bingkunMember.exportPurchase, obj, '消费记录')
    },
    formatDateTime,
  },
  components: {
    XtTable,
  },
}
</script>

<style lang="scss" scoped>
.dataReport_main {
  height: 100%;
  padding: 20px 14px 0;
  box-sizing: border-box;
  .flex {
    display: flex;
  }
  ::v-deep .el-table__expanded-cell[class*="cell"] {
    padding: 0;
  }
  ::v-deep .hide-expand .el-table__expand-column .cell {
    display: none;
  }
  .mr15 {
    margin: 15px 0;
  }
  .table_title {
    font-size: 16px;
    color: #757575;
    font-weight: bold;
  }
  .exportTip {
    color: #909399;
    margin-right: 10px;
    font-size: 14px;
  }
  .mr50 {
    margin-right: 50px;
  }
  .summary-row {
    padding: 10px 0;
    font-size: 14px;
    color: #606266;
    b {
      font-weight: 600;
    }
  }
}
</style>
