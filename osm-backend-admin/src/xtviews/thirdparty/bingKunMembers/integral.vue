<template>
  <div class="dataReport_main">
    <el-card class="box-card">
      <div class="flex flex_jsb" style="align-items: center">
        <div class="mr15">
          <span class="exportTip">时间周期：</span>
          <el-radio-group v-model="pageOpitons.timeType" size="small">
            <el-radio-button label="1">本月</el-radio-button>
            <el-radio-button label="2">自定义</el-radio-button>
          </el-radio-group>
          <template v-if="pageOpitons.timeType == 2">
            <el-date-picker
              v-model="currentMonth"
              type="daterange"
              size="small"
              @change="monthChange"
              :default-time="['00:00:00', '23:59:59']"
              value-format="yyyy-MM-dd HH:mm:ss"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
            >
            </el-date-picker>
            <!-- <el-date-picker
              v-model="currentMonth"
              size="small"
              @change="monthChange"
              type="monthrange"
              range-separator="至"
              start-placeholder="开始月份"
              end-placeholder="结束月份"
            >
            </el-date-picker> -->
          </template>
        </div>
        <span>
          <el-button type="primary" size="mini" @click="searchData"
            >查询</el-button
          >
          <el-button size="mini" @click="resetData">重置</el-button>
        </span>
      </div>
      <div class="table_title flex_jsb">
        <span>积分明细列表:</span>
        <el-button type="primary" size="mini" @click="onExport"
          >导出数据</el-button
        >
      </div>
      <xt-table
        ref="tableRef"
        :columns="column"
        :data="data"
        :total="total"
        :isShowPagination="true"
        @on-change="getData"
      >
      </xt-table>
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
      pageOpitons: {
        pageNo: 1,
        pageSize: 10,
        timeType: '1',
        memberCode: '',
        startTime: '',
        endTime: '',
      },
    }
  },
  computed: {
    column() {
      let arr = [
        {
          title: '名称',
          key: 'businessName',
          minWidth: 160,
          align: 'center',
        },
        {
          title: '门店积分变动',
          key: 'point',
          width: 150,
          align: 'center',
        },
        {
          title: '所属百货门店名称',
          key: 'counterName',
          minWidth: 150,
          align: 'center',
        },
        {
          title: '所属百货门店ID',
          key: 'counterCode',
          width: 150,
          align: 'center',
        },
        {
          title: '变动时间',
          key: 'orderDate',
          width: 170,
          align: 'center',
        },
        {
          title: '变动周期',
          key: 'timeRange',
          minWidth: 180,
          align: 'center',
        },
      ]
      return arr
    },
  },
  created() {
    this.userdetail = this.$route.query
    this.init()
  },
  mounted() {},
  watch: {},
  methods: {
    init() {
      this.pageOpitons.memberCode = this.userdetail.memberCode
      this.getDatas()
    },
    getDatas() {
      this.$store.commit('user/SET_MINITABLELOADING', true)
      mrzzapi.bingkunMember.pointList(this.pageOpitons).then((res) => {
        this.$store.commit('user/SET_MINITABLELOADING', false)
        if (res.code === 1) {
          let st, et
          if (this.pageOpitons.timeType == 1) {
            st = moment().startOf('month').format('YYYY-MM')
            et = moment().endOf('month').format('YYYY-MM')
          } else {
            st = moment(this.currentMonth[0])
              .startOf('month')
              .format('YYYY-MM')
            et = moment(this.currentMonth[1]).endOf('month').format('YYYY-MM')
          }
          this.data = res.data.list
          this.data.forEach((ele) => {
            ele.timeRange = st + ' / ' + et
          })
          this.total = res.data.total
        }
      }).catch(() => {
        this.$store.commit('user/SET_MINITABLELOADING', false)
      })
    },
    getData(val) {
      if (val) {
        this.pageOpitons.pageNo = val.currpage
        this.pageOpitons.pageSize = val.pagesize
        this.getDatas()
      }
    },
    searchData() {
      if (this.pageOpitons.timeType == 2) {
        if (!this.pageOpitons.startTime) {
          return this.$message.warning('请先选择时间范围')
        }
      }
      this.getDatas()
    },
    resetData() {
      this.currentMonth = []
      this.pageOpitons.startTime = ''
      this.pageOpitons.endTime = ''
      this.pageOpitons.timeType = '1'
      this.getDatas()
    },
    monthChange(e) {
      if (e) {
        this.pageOpitons.startTime = e[0]
        this.pageOpitons.endTime = e[1]
      } else {
        this.pageOpitons.startTime = ''
        this.pageOpitons.endTime = ''
      }
    },
    onExport() {
      let st, et
      if (this.pageOpitons.timeType == 1) {
        st = moment().startOf('month').format('YYYY-MM-DD HH:mm:ss')
        et = moment().format('YYYY-MM-DD HH:mm:ss')
      } else {
        st = this.pageOpitons.startTime
        et = this.pageOpitons.endTime
      }
      const obj = {
        memberCode: this.userdetail.memberCode,
        timeType: this.pageOpitons.timeType,
        startTime: st,
        endTime: et
      }
      mrzzExportData(this, mrzzapi.bingkunMember.exportPoint, obj, '积分明细')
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
  .mr15 {
    margin: 15px 0;
  }
  .table_title {
    font-size: 16px;
    color: #757575;
    font-weight: bold;
    margin-bottom: 15px;
  }
  .exportTip {
    color: #909399;
    margin-right: 10px;
    font-size: 14px;
  }
  .mr50 {
    margin-right: 50px;
  }
}
</style>
