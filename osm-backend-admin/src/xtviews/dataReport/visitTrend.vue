/**
访问趋势报表
*/
<template>
  <div class="dataReport_main">
    <el-tabs type="border-card" @tab-click="changeTab">
      <el-tab-pane label="用户访问小程序日趋势">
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
              doExport('exportDataVisitTrend', '用户访问小程序日趋势表', {
                typeTrend: 1,
                ...exportDate1,
              })
            "
            >导出数据</el-button
          >
        </div>
        <xt-table :columns="column1" :data="data1"> </xt-table>
      </el-tab-pane>
      <el-tab-pane label="用户访问小程序周趋势">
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
              doExport('exportDataVisitTrend', '用户访问小程序周趋势表', {
                typeTrend: 3,
                ...exportDate2,
              })
            "
            >导出数据</el-button
          >
        </div>
        <xt-table :columns="column2" :data="data2"> </xt-table>
      </el-tab-pane>
      <el-tab-pane label="用户访问小程序月趋势">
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
              doExport('exportDataVisitTrend', '用户访问小程序月趋势表', {
                typeTrend: 2,
                ...exportDate3,
              })
            "
            >导出数据</el-button
          >
        </div>
        <xt-table :columns="column3" :data="data3"> </xt-table>
      </el-tab-pane>
      <el-tab-pane label="小程序新增或活跃用户的画像分布数据">
        <div class="flex_jsb mr15">
          <div>
            <span class="exportTip">时间筛选:</span>
            <span class="exportTip">{{ refDate }}</span>
            <el-button
              :type="activeIndex == 0 ? 'primary' : ''"
              size="mini"
              @click="nearlyDay(1, 0)"
              >近1天</el-button
            >
            <el-button
              :type="activeIndex == 1 ? 'primary' : ''"
              size="mini"
              @click="nearlyDay(7, 1)"
              >近7天</el-button
            >
            <el-button
              :type="activeIndex == 2 ? 'primary' : ''"
              size="mini"
              @click="nearlyDay(30, 2)"
              >近30天</el-button
            >
          </div>
        </div>
        <div class="exportTip" style="margin: 15px 0">新用户画像:</div>
        <div class="table_vis" v-loading="$store.state.user.miniTableLoading">
          <div
            v-for="(item, index) in visitUv_name"
            :key="item.field"
            :class="index == 5 ? 'boder_r' : ''"
          >
            <div class="table_top">{{ item.name }}</div>
            <div class="table_bot">
              <div
                :class="
                  index == visitUv1.visitUv[item.field].length
                    ? 'border_no'
                    : ''
                "
                v-for="(ele, index) in visitUv1.visitUv[item.field]"
                :key="index"
              >
                <div class="left">{{ ele.name }}</div>
                <div class="right">{{ ele.value }}</div>
              </div>
            </div>
          </div>
        </div>
        <div class="exportTip" style="margin: 15px 0">活跃用户画像:</div>
        <div class="table_vis" v-loading="$store.state.user.miniTableLoading">
          <div
            v-for="(item, index) in visitUv_name"
            :key="item.field"
            :class="index == 5 ? 'boder_r' : ''"
          >
            <div class="table_top">{{ item.name }}</div>
            <div class="table_bot">
              <div
                v-for="(ele, index) in visitUv1.visitUvNew[item.field]"
                :key="index"
              >
                <div class="left">{{ ele.name }}</div>
                <div class="right">{{ ele.value }}</div>
              </div>
            </div>
          </div>
        </div>
      </el-tab-pane>
      <el-tab-pane label="小程序启动性能，运行性能">
        <div class="flex_jsb mr15">
          <div>
            <span class="exportTip">时间筛选:</span>
            <el-date-picker
              v-model="date5"
              type="daterange"
              size="mini"
              value-format="timestamp"
              range-separator="至"
              :picker-options="pickerOptions1"
              @change="changeDate($event, 5)"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
            >
            </el-date-picker>
            <span class="exportTip" style="margin-left: 20px">数据类型:</span>
            <el-select
              v-model="exportDate5.module"
              placeholder="请选择类型"
              size="mini"
              @change="getDatas('data5', 'getPerformanceData', exportDate5)"
            >
              <el-option
                v-for="item in moduleType"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              >
              </el-option>
            </el-select>
          </div>
          <el-button
            type="primary"
            size="mini"
            @click="
              doExport(
                'exportPerformanceData',
                '小程序启动性能，运行性能表',
                exportDate5
              )
            "
            >导出数据</el-button
          >
        </div>
        <xt-table :columns="column5" :data="data5"> </xt-table>
      </el-tab-pane>
      <el-tab-pane label="小程序访问分布">
        <div class="flex_jsb mr15">
          <div>
            <span class="exportTip">时间筛选:</span>
            <el-date-picker
              v-model="date6"
              type="date"
              size="mini"
              :picker-options="pickerOptions1"
              value-format="yyyy-MM-dd"
              placeholder="选择日期"
              @change="changeDate($event, 6)"
            >
            </el-date-picker>
          </div>
          <el-button
            type="primary"
            size="mini"
            @click="
              doExport('exVisitDistribution', '小程序访问分布表', exportDate6)
            "
            >导出数据</el-button
          >
        </div>
        <xt-table :columns="column6" :data="data6" :maxheight="maxheight"> </xt-table>
      </el-tab-pane>
      <el-tab-pane label="小程序访问页面">
        <div class="flex_jsb mr15">
          <div>
            <span class="exportTip">时间筛选:</span>
            <el-date-picker
              v-model="date7"
              type="date"
              size="mini"
              :picker-options="pickerOptions1"
              value-format="yyyy-MM-dd"
              placeholder="选择日期"
              @change="changeDate($event, 7)"
            >
            </el-date-picker>
          </div>
          <el-button
            type="primary"
            size="mini"
            @click="
              doExport('exportVisitPage', '小程序访问页面表', exportDate7)
            "
            >导出数据</el-button
          >
        </div>
        <xt-table :columns="column7" :data="data7"> </xt-table>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script>
var moment = require("moment");
import subapi from "@/api/subapi";
import common from "./mixins/common";
import XtTable from "_c/XtTable/index";
import {
  access_source_key,
  IndexCode,
  access_staytime_key,
  access_depth_key,
} from "@/utils/formatterConfig";
import {
  getMon,
  getWeek,
  getMonthStartAndEnd,
} from "@/utils/utils";
export default {
  props: {},
  mixins: [common],
  data() {
    return {
      data1: [], //用户访问小程序日趋势
      data2: [], //用户访问小程序周趋势
      data3: [], //用户访问小程序月趋势
      data4: [], //用户访问小程序概况
      data5: [], //小程序启动性能，运行性能
      data6: [], //小程序访问分布
      data7: [], //小程序访问页面
      date1: "",
      date2: "",
      date3: "",
      date4: "",
      date5: "",
      date6: "",
      date7: "",
      access_source: [], //访问来源
      access_staytime: [], //访问时长
      access_depth: [], //访问深度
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
      exportDate5: {
        time: {
          end_timestamp: "",
          begin_timestamp: "",
        },
        module: "10016",
        params: [],
      },
      visitUv_name: [
        { name: "省份", field: "province" },
        { name: "城市", field: "city" },
        { name: "性别", field: "genders" },
        { name: "平台", field: "platforms" },
        { name: "设备", field: "devices" },
        { name: "年龄段", field: "ages" },
      ],
      exportDate6: {
        beginDate: "", //年
        endDate: "",
      },
      exportDate7: {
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
      moduleType: [
        {
          value: "10016",
          label: "打开率",
        },
        {
          value: "10017",
          label: "启动各阶段耗时",
        },
        {
          value: "10021",
          label: "页面切换耗时",
        },
        {
          value: "10022",
          label: "内存指标",
        },
        {
          value: "10023",
          label: "内存异常",
        },
      ],
      activeIndex: 0,
      refDate: "", //时间
      maxheight: 0,
    };
  },
  computed: {
    visitUv1() {
      let obj = {
        visitUv: [],
        visitUvNew: [],
      };
      for (let key in this.data4.visitUv) {
        let arr = [];
        for (let item in this.data4.visitUv[key]) {
          arr.push({
            name: item,
            value: this.data4.visitUv[key][item],
          });
        }
        obj.visitUv[key] = arr;
      }
      for (let key in this.data4.visitUvNew) {
        let arr = [];
        for (let item in this.data4.visitUvNew[key]) {
          arr.push({
            name: item,
            value: this.data4.visitUvNew[key][item],
          });
        }
        obj.visitUvNew[key] = arr;
      }
      return obj;
    },
    column1() {
      let arr = [
        {
          title: "日期",
          key: "refDate",
          minWidth: 150,
          align: "center",
        },
        {
          title: "打开次数",
          key: "sessionCnt",
          minWidth: 150,
          sortable: true,
          align: "center",
        },
        {
          title: "访问次数",
          key: "visitPv",
          minWidth: 150,
          sortable: true,
          align: "center",
        },
        {
          title: "访问人数",
          key: "visitUv",
          minWidth: 150,
          sortable: true,
          align: "center",
        },
        {
          title: "新用户数",
          key: "visitUvNew",
          minWidth: 150,
          sortable: true,
          align: "center",
        },
        {
          title: "人均停留时长(秒)",
          key: "stayTimeUv",
          minWidth: 150,
          sortable: true,
          align: "center",
        },
        {
          title: "次均停留时长(秒)",
          key: "stayTimeSession",
          minWidth: 150,
          sortable: true,
          align: "center",
        },
        {
          title: "平均访问深度",
          key: "visitDepth",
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
          key: "refDate",
          minWidth: 250,
          align: "center",
        },
        {
          title: "打开次数",
          key: "sessionCnt",
          minWidth: 150,
          sortable: true,
          align: "center",
        },
        {
          title: "访问次数",
          key: "visitPv",
          minWidth: 150,
          sortable: true,
          align: "center",
        },
        {
          title: "访问人数",
          key: "visitUv",
          minWidth: 150,
          sortable: true,
          align: "center",
        },
        {
          title: "新用户数",
          key: "visitUvNew",
          minWidth: 150,
          sortable: true,
          align: "center",
        },
        {
          title: "人均停留时长(秒)",
          key: "stayTimeUv",
          minWidth: 150,
          sortable: true,
          align: "center",
        },
        {
          title: "次均停留时长(秒)",
          key: "stayTimeSession",
          minWidth: 150,
          sortable: true,
          align: "center",
        },
        {
          title: "平均访问深度",
          key: "visitDepth",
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
          key: "refDate",
          minWidth: 150,
          align: "center",
        },
        {
          title: "打开次数",
          key: "sessionCnt",
          minWidth: 150,
          sortable: true,
          align: "center",
        },
        {
          title: "访问次数",
          key: "visitPv",
          minWidth: 150,
          sortable: true,
          align: "center",
        },
        {
          title: "访问人数",
          key: "visitUv",
          minWidth: 150,
          sortable: true,
          align: "center",
        },
        {
          title: "新用户数",
          key: "visitUvNew",
          minWidth: 150,
          sortable: true,
          align: "center",
        },
        {
          title: "人均停留时长(秒)",
          key: "stayTimeUv",
          minWidth: 150,
          sortable: true,
          align: "center",
        },
        {
          title: "次均停留时长(秒)",
          key: "stayTimeSession",
          minWidth: 150,
          sortable: true,
          align: "center",
        },
        {
          title: "平均访问深度",
          key: "visitDepth",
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
          title: "省份",
          key: "province",
          minWidth: 150,
          align: "center",
        },
        {
          title: "城市",
          key: "city",
          minWidth: 150,
          sortable: true,
          align: "center",
        },
        {
          title: "性别",
          key: "genders",
          minWidth: 150,
          sortable: true,
          align: "center",
        },
        {
          title: "平台",
          key: "platforms",
          minWidth: 150,
          sortable: true,
          align: "center",
        },
        {
          title: "设备",
          key: "devices",
          minWidth: 150,
          sortable: true,
          align: "center",
        },
        {
          title: "年龄",
          key: "ages",
          minWidth: 150,
          sortable: true,
          align: "center",
        },
      ];
      return arr;
    },
    column5() {
      let arr = [
        {
          title: "日期",
          key: "refDate",
          minWidth: 150,
          align: "center",
        },
        {
          title: "性能数据指标",
          key: "id",
          minWidth: 150,
          align: "center",
        },
        {
          title: "性能数据指标中文名",
          key: "zh",
          minWidth: 150,
          align: "center",
        },
        {
          title: "性能数据值",
          key: "value",
          minWidth: 150,
          sortable: true,
          align: "center",
        },
      ];
      return arr;
    },
    column6() {
      let arr = [
        {
          title: "日期",
          key: "refDate",
          minWidth: 150,
          align: "center",
        },
        {
          title: "分布类型",
          key: "indexCode",
          minWidth: 150,
          align: "center",
          formatter: function (row) {
            return IndexCode[row.indexCode];
          },
        },
        {
          title: "场景来源",
          key: "key",
          minWidth: 150,
          align: "center",
          formatter: function (row) {
            return access_source_key[row.key];
          },
        },
        {
          title: "该场景访问 pv",
          key: "value",
          minWidth: 150,
          align: "center",
          formatter: function (row) {
            if (row.indexCode == "access_staytime_info") {
              return access_staytime_key[row.value];
            } else if (row.indexCode == "access_depth_info") {
              return access_depth_key[row.value];
            } else {
              return row.value;
            }
          },
        },
      ];
      return arr;
    },
    column7() {
      let arr = [
        {
          title: "页面路径",
          key: "pagePath",
          minWidth: 250,
          align: "center",
        },
        {
          title: "访问次数",
          key: "pageVisitPv",
          minWidth: 150,
          sortable: true,
          align: "center",
        },
        {
          title: "访问人数",
          key: "pageVisitUv",
          minWidth: 150,
          sortable: true,
          align: "center",
        },
        {
          title: "次均停留时长",
          key: "pageStayTimePv",
          minWidth: 150,
          sortable: true,
          align: "center",
        },
        {
          title: "进入页次数",
          key: "entryPagePv",
          minWidth: 150,
          sortable: true,
          align: "center",
        },
        {
          title: "退出页次数",
          key: "exitPagePv",
          minWidth: 150,
          sortable: true,
          align: "center",
        },
        {
          title: "转发次数",
          key: "pageSharePv",
          minWidth: 150,
          sortable: true,
          align: "center",
        },
        {
          title: "转发人数",
          key: "pageShareUv",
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
  mounted() {
    let tabsH = document.querySelector(".el-tabs").offsetHeight;
    this.maxheight = tabsH - 170;
  },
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
      this.exportDate5.time.end_timestamp = moment(preDate).valueOf() / 1000;
      this.exportDate5.time.begin_timestamp = moment(preDate).valueOf() / 1000;
      this.exportDate6 = {
        beginDate: preDate,
        endDate: preDate,
      };
      this.exportDate7 = {
        beginDate: preDate,
        endDate: preDate,
      };
      this.getDatas("data1", "getDailyVisitTrend", this.exportDate1);
    },
    getDatas(val1, val2, params = {}) {
      // if (val1 == "data1")
      this.$store.commit("user/SET_MINITABLELOADING", true);
      subapi._w.dataManage[val2](params).then((res) => {
        if (res.err === 0) {
          // if (val1 == "data1")
          this.$store.commit("user/SET_MINITABLELOADING", false);
          if (val1 == "data4") {
            this[val1] = res.data;
          } else {
            this[val1] = res.data.list;
          }
          if (val1 == "data1") {
            this[val1].map((ele) => {
              ele.refDate = moment(ele.refDate).format("yyyy-MM-DD");
              return ele;
            });
          } else if (val1 == "data3") {
            this[val1].map((ele) => {
              ele.refDate = moment(ele.refDate).format("yyyy-MM");
              return ele;
            });
          } else if (val1 == "data4") {
            this.refDate = res.data.refDate;
          }
        } else {
          this.$store.commit("user/SET_MINITABLELOADING", false);
          this.$message.error(res.msg);
        }
      });
    },
    changeDate(e, type) {
      if (type == 1) {
        if (e) {
          this.exportDate1 = {
            beginDate: e,
            endDate: e,
          };
          this.getDatas("data1", "getDailyVisitTrend", this.exportDate1);
        }
      } else if (type == 2) {
        if (e) {
          let arr = this.getTime(e);
          this.exportDate2 = {
            beginDate: arr[0],
            endDate: arr[1],
          };
          this.getDatas("data2", "getWeeklyVisitTrend", this.exportDate2);
        }
      } else if (type == 3) {
        if (e) {
          this.exportDate3 = {
            beginDate: this.getCurrentMonthFirst(e),
            endDate: this.getCurrentMonthLast(e),
          };
          this.getDatas("data3", "getMonthlyVisitTrend", this.exportDate3);
        }
      } else if (type == 4) {
        if (e) {
          this.exportDate4 = {
            beginDate: e,
            endDate: e,
          };
          this.getDatas("data4", "getDailySummary", this.exportDate4);
        }
      } else if (type == 5) {
        if (e) {
          let timeGap = e[1] - e[0] > 30 * 24 * 60 * 60 * 1000;
          if (timeGap)
            return this.$message.error("选择时间段不能超过30天,请重新选择");
          this.exportDate5.time.begin_timestamp = e[0] / 1000;
          this.exportDate5.time.end_timestamp = e[1] / 1000;
          this.getDatas("data5", "getPerformanceData", this.exportDate5);
        }
      } else if (type == 6) {
        if (e) {
          this.exportDate6 = {
            beginDate: e,
            endDate: e,
          };
          this.getDatas("data6", "getVisitDistribution", this.exportDate6);
        }
      } else if (type == 7) {
        if (e) {
          this.exportDate7 = {
            beginDate: e,
            endDate: e,
          };
          this.getDatas("data7", "getVisitPage", this.exportDate7);
        }
      }
    },
    //选项卡切换
    changeTab(e) {
      if (e.index != this.tabIndex) {
        this.clearTime();
        if (e.index == 0) {
          this.getDatas("data1", "getDailyVisitTrend", this.exportDate1);
        } else if (e.index == 1) {
          this.getDatas("data2", "getWeeklyVisitTrend", this.exportDate2);
        } else if (e.index == 2) {
          this.getDatas("data3", "getMonthlyVisitTrend", this.exportDate3);
        } else if (e.index == 3) {
          this.getDatas("data4", "getUserPortrait", this.exportDate4);
        } else if (e.index == 4) {
          this.getDatas("data5", "getPerformanceData", this.exportDate5);
        } else if (e.index == 5) {
          this.getDatas("data6", "getVisitDistribution", this.exportDate6);
        } else if (e.index == 6) {
          this.getDatas("data7", "getVisitPage", this.exportDate7);
        }
        this.tabIndex = e.index;
      }
    },
    //最近天数切换
    nearlyDay(val, val1) {
      if (val1 == this.activeIndex) return;
      let preDay1 = new Date().getTime() - 24 * 60 * 60 * 1000;
      let preDay7 = preDay1 - 6 * 24 * 60 * 60 * 1000;
      let preDay30 = preDay1 - 29 * 24 * 60 * 60 * 1000;
      preDay1 = moment(preDay1).format("YYYY-MM-DD");
      preDay7 = moment(preDay7).format("YYYY-MM-DD");
      preDay30 = moment(preDay30).format("YYYY-MM-DD");
      if (val == 1) {
        this.exportDate4 = {
          beginDate: preDay1,
          endDate: preDay1,
        };
      } else if (val == 7) {
        this.exportDate4 = {
          beginDate: preDay7,
          endDate: preDay1,
        };
      } else if (val == 30) {
        this.exportDate4 = {
          beginDate: preDay30,
          endDate: preDay1,
        };
      }
      this.activeIndex = val1;
      this.getDatas("data4", "getUserPortrait", this.exportDate4);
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
    clearTime() {
      this.date1 = "";
      this.date2 = "";
      this.date3 = "";
      this.date4 = "";
      this.date5 = "";
      this.date6 = "";
      this.date7 = "";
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
  .table_vis {
    width: 100%;
    display: flex;
    color: #909399;
    font-size: 14px;
    text-align: center;
    justify-content: space-around;
    .boder_r {
      border-right: 1px solid #909399;
    }
    > div {
      width: 100%;
      border: 1px solid #909399;
      border-right: none;

      .table_top {
        height: 50px;
        line-height: 50px;
        border-bottom: 1px solid #909399;
      }
      .table_bot {
        > div {
          // height: 40px;
          line-height: 40px;
          text-align: center;
          display: flex;
          border-bottom: 1px solid #909399;
          .left {
            width: 70%;
            border-right: 1px solid #909399;
          }
          .right {
            width: 30%;
          }
        }
        .border_no {
          border-bottom: none;
        }
      }
    }
  }
}
</style>
