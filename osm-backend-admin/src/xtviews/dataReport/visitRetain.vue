/** 
访问留存报表
*/
<template>
  <div class="dataReport_main">
    <el-tabs type="border-card" @tab-click="changeTab">
      <el-tab-pane label="用户访问小程序日留存">
        <div class="flex_jsb mr15">
          <div>
            <span class="exportTip">时间筛选:</span>
            <el-date-picker
              v-model="date1"
              type="date"
              size="mini"
              :picker-options="pickerOptions1"
              value-format="yyyy-MM-dd"
              placeholder="选择日期"
              @change="changeDate($event, 1)"
            >
            </el-date-picker>
          </div>
          <el-button
            type="primary"
            size="mini"
            @click="
              doExport('exportDataRetain', '用户访问小程序日留存表', {
                typeRetain: 1,
                ...exportDate1,
              })
            "
            >导出数据</el-button
          >
        </div>
        <xt-table :columns="column1" :data="data1"> </xt-table>
      </el-tab-pane>
      <el-tab-pane label="用户访问小程序周留存">
        <div class="flex_jsb mr15">
          <div>
            <span class="exportTip">时间筛选:</span>
            <el-date-picker
              v-model="date2"
              type="week"
              size="mini"
              :picker-options="pickerOptions2"
              format="yyyy 第 WW 周"
              value-format="yyyy-MM-dd"
              placeholder="选择周"
              @change="changeDate($event, 2)"
            >
            </el-date-picker>
          </div>
          <el-button
            type="primary"
            size="mini"
            @click="
              doExport('exportDataRetain', '用户访问小程序周留存表', {
                typeRetain: 3,
                ...exportDate2,
              })
            "
            >导出数据</el-button
          >
        </div>
        <xt-table :columns="column2" :data="data2"> </xt-table>
      </el-tab-pane>
      <el-tab-pane label="用户访问小程序月留存">
        <div class="flex_jsb mr15">
          <div>
            <span class="exportTip">时间筛选:</span>
            <el-date-picker
              v-model="date3"
              type="month"
              size="mini"
              value-format="yyyy-MM"
              :picker-options="pickerOptions3"
              placeholder="选择月份"
              @change="changeDate($event, 3)"
            >
            </el-date-picker>
          </div>
          <el-button
            type="primary"
            size="mini"
            @click="
              doExport('exportDataRetain', '用户访问小程序月留存表', {
                typeRetain: 2,
                ...exportDate3,
              })
            "
            >导出数据</el-button
          >
        </div>
        <xt-table :columns="column3" :data="data3"> </xt-table>
      </el-tab-pane>
      <el-tab-pane label="用户访问小程序概况">
        <div class="flex_jsb mr15">
          <div>
            <span class="exportTip">时间筛选:</span>
            <el-date-picker
              v-model="date4"
              type="date"
              size="mini"
              :picker-options="pickerOptions1"
              value-format="yyyy-MM-dd"
              placeholder="选择日期"
              @change="changeDate($event, 4)"
              >23
            </el-date-picker>
          </div>
          <el-button
            type="primary"
            size="mini"
            @click="
              doExport('exportDataRetain', '用户访问小程序概况表', {
                typeRetain: 4,
                ...exportDate4,
              })
            "
            >导出数据</el-button
          >
        </div>
        <xt-table :columns="column4" :data="data4"> </xt-table>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script>
var moment = require("moment");
import subapi from "@/api/subapi";
import common from "./mixins/common";
import XtTable from "_c/XtTable/index";
import { getMon, getMonthStartAndEnd, getWeek } from "@/utils/utils";
export default {
  props: {},
  mixins: [common],
  data() {
    return {
      data1: [], //用户访问小程序日留存
      data2: [], //用户访问小程序周留存
      data3: [], //用户访问小程序月留存
      data4: [], //用户访问小程序概况
      date1: "",
      date2: "",
      date3: "",
      date4: "",
      tabIndex: "0",
      exportDate1: {
        beginDate: "", //日
        endDate: "", //日
      },
      exportDate2: {
        beginDate: "", //周
        endDate: "", //周
      },
      exportDate3: {
        beginDate: "", //月
        endDate: "",
      },
      exportDate4: {
        beginDate: "", //年
        endDate: "",
      },
      // 时间选择配置
      pickerOptions1: {
        disabledDate(time) {
          return time.getTime() > Date.now() - 8.64e7; //当天可选的话-8.64e7
        },
      },
      // 禁选当前周
      pickerOptions2: {
        disabledDate(time) {
          let day = Date.now();
          let limit = getMon(day);
          let limitTime = new Date(limit);
          return time.getTime() > limitTime.getTime() - 8.64e7;
        },
        firstDayOfWeek: 1,
      },
      //禁选当前月
      pickerOptions3: {
        disabledDate(time) {
          let t = new Date().getDate();
          return time.getTime() > Date.now() - 8.64e7 * t;
        },
      },
    };
  },
  computed: {
    column1() {
      let arr = [
        {
          title: "日期",
          key: "dateTime",
          minWidth: 150,
          align: "center",
        },
        {
          title: "新增用户留存",
          key: "visitUvNew",
          minWidth: 150,
          sortable: true,
          align: "center",
        },
        {
          title: "活跃用户留存",
          key: "visitUv",
          minWidth: 150,
          sortable: true,
          align: "center",
        },
      ];
      return arr;
    },
    column2() {
      let arr = [
        {
          title: "日期",
          key: "dateTime",
          minWidth: 150,
          align: "center",
        },
        {
          title: "新增用户留存",
          key: "visitUvNew",
          minWidth: 150,
          sortable: true,
          align: "center",
        },
        {
          title: "活跃用户留存",
          key: "visitUv",
          minWidth: 150,
          sortable: true,
          align: "center",
        },
      ];
      return arr;
    },
    column3() {
      let arr = [
        {
          title: "日期",
          key: "dateTime",
          minWidth: 150,
          align: "center",
        },
        {
          title: "新增用户留存",
          key: "visitUvNew",
          minWidth: 150,
          sortable: true,
          align: "center",
        },
        {
          title: "活跃用户留存",
          key: "visitUv",
          minWidth: 150,
          sortable: true,
          align: "center",
        },
      ];
      return arr;
    },
    column4() {
      let arr = [
        {
          title: "日期",
          key: "dateTime",
          minWidth: 150,
          align: "center",
        },
        {
          title: "累计用户数",
          key: "visitTotal",
          minWidth: 150,
          sortable: true,
          align: "center",
        },
        {
          title: "转发次数",
          key: "sharePv",
          minWidth: 150,
          sortable: true,
          align: "center",
        },
        {
          title: "转发人数",
          key: "shareUv",
          minWidth: 150,
          sortable: true,
          align: "center",
        },
      ];
      return arr;
    },
  },
  created() {
    this.init();
  },
  mounted() {},
  watch: {},
  methods: {
    init() {
      var preDate = new Date(new Date().getTime() - 24 * 60 * 60 * 1000); //当前日期前一天
      preDate = moment(preDate).format("YYYY-MM-DD");
      this.exportDate1 = {
        beginDate: preDate,
        endDate: preDate,
      };
      this.exportDate2 = {
        beginDate: getWeek(7),
        endDate: getWeek(1),
      };
      this.exportDate3 = {
        beginDate: getMonthStartAndEnd(-1)[0],
        endDate: getMonthStartAndEnd(-1)[1],
      };
      this.exportDate4 = {
        beginDate: preDate,
        endDate: preDate,
      };
      this.getDatas("data1", "getDailyRetain", this.exportDate1);
      // this.getDatas("data2", "getWeeklyRetain", this.exportDate2);
      // this.getDatas("data3", "getMonthlyRetain", this.exportDate3);
      // this.getDatas("data4", "getDailySummary", this.exportDate4);
    },
    getDatas(val1, val2, params = {}) {
      // if (val1 == "data1")
      this.$store.commit("user/SET_MINITABLELOADING", true);
      subapi._w.dataManage[val2](params).then((res) => {
        if (res.err === 0) {
          this[val1] = res.data.list;
          if (val1 != "data4") {
            this[val1].map((ele, index) => {
              let realIndex = "";
              if (index == 8) {
                realIndex = 14;
              } else if (index == 9) {
                realIndex = 30;
              } else {
                realIndex = index;
              }
              ele.visitUvNew = ele.visitUvNew[realIndex];
              ele.visitUv = ele.visitUv[realIndex];
              return ele;
            });
          }
        }
        this.$store.commit("user/SET_MINITABLELOADING", false);
      });
    },
    //选项卡切换
    changeTab(e) {
      if (e.index != this.tabIndex) {
        if (e.index == 0) {
          this.getDatas("data1", "getDailyRetain", this.exportDate1);
        } else if (e.index == 1) {
          this.getDatas("data2", "getWeeklyRetain", this.exportDate2);
        } else if (e.index == 2) {
          this.getDatas("data3", "getMonthlyRetain", this.exportDate3);
        } else if (e.index == 3) {
          this.getDatas("data4", "getDailySummary", this.exportDate4);
        }
        this.tabIndex = e.index;
      }
    },
    changeDate(e, type) {
      if (type == 1) {
        if (e) {
          this.exportDate1 = {
            beginDate: e,
            endDate: e,
          };
          this.getDatas("data1", "getDailyRetain", this.exportDate1);
        }
      } else if (type == 2) {
        if (e) {
          let arr = this.getTime(e);
          this.exportDate2 = {
            beginDate: arr[0],
            endDate: arr[1],
          };
          this.getDatas("data2", "getWeeklyRetain", this.exportDate2);
        }
      } else if (type == 3) {
        if (e) {
          this.exportDate3 = {
            beginDate: this.getCurrentMonthFirst(e),
            endDate: this.getCurrentMonthLast(e),
          };
          this.getDatas("data3", "getMonthlyRetain", this.exportDate3);
        }
      } else if (type == 4) {
        if (e) {
          this.exportDate4 = {
            beginDate: e,
            endDate: e,
          };
          this.getDatas("data4", "getDailySummary", this.exportDate4);
        }
      }
    },
    //获取指定月份的第一天
    getCurrentMonthFirst(val) {
      var date = new Date(val);
      date.setDate(1);
      var month = parseInt(date.getMonth() + 1);
      var day = date.getDate();
      if (month < 10) {
        month = "0" + month;
      }
      if (day < 10) {
        day = "0" + day;
      }
      return date.getFullYear() + "-" + month + "-" + day;
    },
    //获取指定月份的最后一天
    getCurrentMonthLast(val) {
      var date = new Date(val);
      var currentMonth = date.getMonth();
      var nextMonth = ++currentMonth;
      var nextMonthFirstDay = new Date(date.getFullYear(), nextMonth, 1);
      var oneDay = 1000 * 60 * 60 * 24;
      var lastTime = new Date(nextMonthFirstDay - oneDay);
      var month = parseInt(lastTime.getMonth() + 1);
      var day = lastTime.getDate();
      if (month < 10) {
        month = "0" + month;
      }
      if (day < 10) {
        day = "0" + day;
      }
      return date.getFullYear() + "-" + month + "-" + day;
    },
    getTime(val) {
      var date = new Date(val);
      // 本周一的日期
      date.setDate(date.getDate() - date.getDay() + 1);
      var begin =
        date.getFullYear() + "-" + (date.getMonth() + 1) + "-" + date.getDate();
      // 本周日的日期
      date.setDate(date.getDate() + 6);
      var end =
        date.getFullYear() + "-" + (date.getMonth() + 1) + "-" + date.getDate();
      let timeInfo = [begin, end];
      return timeInfo;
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
  .el-tabs {
    height: calc(100% - 20px);
    ::v-deep .el-tabs__content {
      height: calc(100% - 40px);
      overflow-y: auto;
      padding: 15px;
    }
  }
  .mr15 {
    margin: 15px 0;
  }
  .btnBox {
    margin-bottom: 15px;
    text-align: right;
  }
  .exportTip {
    color: #909399;
    margin-right: 10px;
    font-size: 14px;
  }
}
</style>
