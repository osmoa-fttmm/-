<template>
  <div class="dataReport_main">
    <el-card class="box-card">
      <div class="flex flex_jsb" style="align-items: center">
        <div class="mr15">
          <span class="exportTip">时间周期：</span>
          <el-radio-group
            v-model="pageOpitons.timeType"
            size="small"
          >
            <el-radio-button label="1">本月</el-radio-button>
            <el-radio-button label="2">自定义</el-radio-button>
          </el-radio-group>
          <template v-if="pageOpitons.timeType == 2">
            <el-date-picker
              v-model="currentMonth"
              size="small"
              @change="monthChange"
              type="monthrange"
              range-separator="至"
              start-placeholder="开始月份"
              end-placeholder="结束月份"
            >
            </el-date-picker>
          </template>
        </div>
        <span>
          <el-button type="primary" size="mini" @click="searchData"
            >查询</el-button
          >
          <el-button size="mini" @click="resetData">重置</el-button>
        </span>
      </div>
      <template>
        <div class="table_title flex_jsb">
          <span>线下门店数据列表:</span>
          <el-button type="primary" size="mini" @click="onExport"
            >导出数据</el-button
          >
        </div>
        <xt-table ref="tableRef" :columns="column" :data="data" :total="total">
        </xt-table>
      </template>
    </el-card>
  </div>
</template>

<script>
var moment = require("moment");
import mrzzapi from "@/api/mrzzapi";
import XtTable from "_c/XtTable/index";
import { mrzzExportData } from "@/utils/utils";
export default {
  name: "thirdparty_bingkunStore_offlineStore",
  props: {},
  data() {
    return {
      data: [],
      total: 0,
      currentMonth: [],
      pageOpitons: {
        counterCode: "",
        timeType: "1",
      },
      // 时间选择配置
      pickerOptions: {
        disabledDate(time) {
          return time.getTime() > Date.now(); //当天可选的话-8.64e7
        },
      },
    };
  },
  computed: {
    column() {
      let arr = [
        {
          title: "中台门店名称",
          key: "onlineStoreName",
          minWidth: 150,
          align: "center",
        },
        {
          title: "中台门店ID",
          key: "onlineStoreId",
          width: 110,
          align: "center",
        },
        {
          title: "线下门店名称",
          key: "offlineStoreName",
          width: 150,
          align: "center",
        },
        {
          title: "线下门店ID",
          key: "offlineStoreId",
          width: 110,
          align: "center",
        },
        {
          title: "销售单数",
          key: "salesOrders",
          width: 110,
          align: "center",
        },
        {
          title: "线下订单总额",
          key: "totalAmountOfOfflineOrders",
          width: 130,
          align: "center",
          formatter: function (row) {
            const val = row.totalAmountOfOfflineOrders
            return val != null ? Number(val).toFixed(2) : '0.00'
          },
        },
        {
          title: "新会员数量",
          key: "newMemberNumber",
          width: 110,
          align: "center",
        },
        {
          title: "老会员数量",
          key: "oldMemberNumber",
          width: 110,
          align: "center",
        },
        {
          title: "非会员数量",
          key: "nonMemberNumber",
          width: 110,
          align: "center",
        },
        {
          title: "新会员客单价",
          key: "newMemberCustomerUnitPrice",
          width: 120,
          align: "center",
          formatter: function (row) {
            const val = row.newMemberCustomerUnitPrice
            return val != null ? Number(val).toFixed(2) : '0.00'
          },
        },
        {
          title: "老会员客单价",
          key: "oldMemberCustomerUnitPrice",
          width: 120,
          align: "center",
          formatter: function (row) {
            const val = row.oldMemberCustomerUnitPrice
            return val != null ? Number(val).toFixed(2) : '0.00'
          },
        },
        {
          title: "非会员客单价",
          key: "nonMemberCustomerUnitPrice",
          width: 120,
          align: "center",
          formatter: function (row) {
            const val = row.nonMemberCustomerUnitPrice
            return val != null ? Number(val).toFixed(2) : '0.00'
          },
        },
        {
          title: "销售客单价",
          key: "salesCustomerUnitPrice",
          width: 120,
          align: "center",
          formatter: function (row) {
            const val = row.salesCustomerUnitPrice
            return val != null ? Number(val).toFixed(2) : '0.00'
          },
        },
        {
          title: "明星品销售金额",
          key: "salesOfStarProducts",
          width: 120,
          align: "center",
          formatter: function (row) {
            const val = row.salesOfStarProducts
            return val != null ? Number(val).toFixed(2) : '0.00'
          },
        },
        {
          title: "新品销售金额",
          key: "newProductSalesAmount",
          width: 120,
          align: "center",
          formatter: function (row) {
            const val = row.newProductSalesAmount
            return val != null ? Number(val).toFixed(2) : '0.00'
          },
        },
        {
          title: "在售系列金额占比",
          key: "proportionOfSeriesAmount",
          width: 200,
          align: "center",
          formatter: function (row) {
            const arr = row.proportionOfSeriesAmount
            if (!arr || !Array.isArray(arr) || arr.length === 0) return '-'
            return arr.map(item => `${item.seriesCode}: ${item.ratio}%`).join(', ')
          }
        },
      ];
      return arr;
    },
  },
  created() {
    this.pageOpitons.counterCode = this.$route.query.counterCode;
    this.getDatas();
  },
  mounted() {},
  watch: {},
  methods: {
    getDatas() {
      this.$store.commit("user/SET_MINITABLELOADING", true);
      mrzzapi.bingkunStore.offlineData(this.pageOpitons).then((res) => {
        this.$store.commit("user/SET_MINITABLELOADING", false);
        if (res.code === 1) {
          this.data = [res.data];
        }
      }).catch(() => {
        this.$store.commit("user/SET_MINITABLELOADING", false);
      });
    },
    searchData() {
      if(this.pageOpitons.timeType==2){
        if(!this.pageOpitons.startTime){
          return this.$message.warning('请先选择时间范围')
        }
      }
      this.getDatas();
    },
    resetData() {
      this.currentMonth = [];
      this.pageOpitons.startTime = "";
      this.pageOpitons.endTime = "";
      this.pageOpitons.timeType = "1";
      this.getDatas();
    },
    monthChange(e) {
      if (e) {
        this.pageOpitons.startTime = moment(e[0])
          .startOf("month")
          .format("YYYY-MM-DD HH:mm:ss")
        this.pageOpitons.endTime = moment(e[1])
          .endOf("month")
          .format("YYYY-MM-DD HH:mm:ss")
      } else {
        this.pageOpitons.startTime = ''
        this.pageOpitons.endTime = ''
      }
    },
    onExport() {
      let st, et;
      if (this.pageOpitons.timeType == 1) {
        st = moment().startOf("month").format("YYYY-MM-DD HH:mm:ss");
        et = moment().endOf("month").format("YYYY-MM-DD HH:mm:ss");
      } else {
        st = this.pageOpitons.startTime;
        et = this.pageOpitons.endTime;
      }
      let obj = {
        counterCode: this.pageOpitons.counterCode,
        timeType: this.pageOpitons.timeType,
        startTime: st,
        endTime: et,
      };
      mrzzExportData(this, mrzzapi.bingkunStore.exportOffline, obj, '线下门店数据')
    },
  },
  components: {
    XtTable,
  },
};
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
