<template>
  <div class="dataReport_main">
    <el-tabs type="border-card">
      <el-tab-pane label="每日签到人数占比">
        <div class="flex_jsb mr15">
          <div>
            <span class="exportTip">导出时间:</span>
            <el-button
              :type="isShowDay ? 'primary' : ''"
              size="mini"
              @click="changeDate('isShowDay', 3)"
              >按日</el-button
            >
            <el-button
              :type="isShowMonth ? 'primary' : ''"
              size="mini"
              @click="changeDate('isShowMonth', 2)"
              >按月</el-button
            >
            <el-button
              :type="isShowYear ? 'primary' : ''"
              size="mini"
              @click="changeDate('isShowYear', 1)"
              >按年</el-button
            >
            <el-button
              :type="isPeriod ? 'primary' : ''"
              size="mini"
              @click="changeDate('isPeriod', 4)"
              >按时间段</el-button
            >
            <el-date-picker
              v-show="isShowDay"
              v-model="exportDate.choiceDay"
              type="date"
              size="mini"
              @change="changeSelectTime($event, 3)"
              value-format="yyyy-MM-dd"
              placeholder="选择日期"
            >
            </el-date-picker>
            <el-date-picker
              v-show="isShowMonth"
              v-model="exportDate.choiceMonth"
              type="month"
              size="mini"
              @change="changeSelectTime($event, 2)"
              value-format="yyyy-MM"
              placeholder="选择月份"
            >
            </el-date-picker>
            <el-date-picker
              v-show="isShowYear"
              v-model="exportDate.choiceYear"
              type="year"
              size="mini"
              @change="changeSelectTime($event, 1)"
              value-format="yyyy"
              placeholder="选择年份"
            >
            </el-date-picker>
            <span v-show="isPeriod">
              <el-date-picker
                v-model="periodValue"
                type="daterange"
                size="mini"
                @change="changeSelectTime($event, 4)"
                value-format="yyyy-MM-dd"
                range-separator="至"
                start-placeholder="开始日期"
                end-placeholder="结束日期"
              >
              </el-date-picker>
            </span>
          </div>
          <el-button
            type="primary"
            size="mini"
            @click="doExport('exportSignIn', '签到数据表', exportDate)"
            >导出数据</el-button
          >
        </div>
        <xt-table :columns="column1" :data="data1"> </xt-table>
      </el-tab-pane>
      <el-tab-pane label="活动参与热度">
        <div class="btnBox">
          <el-button
            type="primary"
            size="mini"
            @click="doExport('exportActivityStatistics', '活动参与热度报表')"
            >导出数据</el-button
          >
        </div>
        <xt-table :columns="column2" :data="data2" :maxheight="maxheight"> </xt-table>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script>
import subapi from "@/api/subapi";
import XtTable from "_c/XtTable/index";
import { ActivityType } from "@/utils/formatterConfig";
export default {
  props: {},
  data() {
    return {
      data1: [],
      data2: [],
      periodValue: [],
      exportDate: {
        choiceType: "",
        choiceDay: "", //日
        choiceMonth: "", //月
        choiceYear: "", //年
        startTime:"",
        endTime:"",
      },
      isShowDay: false,
      isShowMonth: false,
      isShowYear: false,
      isPeriod: false, //时间段
      maxheight: 0,
    };
  },
  computed: {
    column1() {
      let arr = [
        {
          title: "日期",
          key: "dateTime",
          minWidth: 200,
          align: "center",
        },
        {
          title: "深注册用户总人数",
          key: "deepRegisterCount",
          minWidth: 200,
          align: "center",
        },
        {
          title: "今日完成签到用户人数",
          key: "signInCount",
          minWidth: 200,
          align: "center",
        },
        {
          title: "今日完成签到人数占比深注册用户人数",
          key: "signInProportion",
          minWidth: 200,
          align: "center",
          formatter: function (row) {
            return row.signInProportion + "%";
          },
        },
        {
          title: "今日尚未签到用户人数",
          key: "noSignInCount",
          minWidth: 200,
          align: "center",
        },
        {
          title: "今日尚未签到人数占比深注册用户人数",
          key: "noSignInProportion",
          minWidth: 200,
          align: "center",
          formatter: function (row) {
            return row.noSignInProportion + "%";
          },
        },
      ];
      return arr;
    },
    column2() {
      let arr = [
        {
          title: "活动标题",
          key: "title",
          minWidth: 250,
          align: "center",
        },
        {
          title: "活动类型",
          key: "type",
          width: 200,
          align: "center",
          formatter: function (row) {
            if (!isNaN(Number(row.type))) {
              return ActivityType[row.type];
            } else {
              return row.type;
            }
          },
        },
        {
          title: "访问次数",
          key: "visitCount",
          minWidth: 200,
          align: "center",
        },
        {
          title: "访问人数",
          key: "visitPersonCount",
          minWidth: 200,
          align: "center",
        },
        {
          title: "转发次数",
          key: "shareCount",
          minWidth: 200,
          align: "center",
        },
        {
          title: "转发人数",
          key: "sharePersonCount",
          minWidth: 200,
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
      this.getLists("data1", "getProportionList");
      this.getLists("data2", "getSelectActivityStatistics");
    },
    getLists(val1, val2, params = {}) {
      this.$store.commit("user/SET_MINITABLELOADING", true);
      subapi._w.dataManage[val2](params).then((res) => {
        if (res.err === 0) {
          this.$store.commit("user/SET_MINITABLELOADING", false);
          this[val1] = res.data.list;
        }
      });
    },
    changeDate(date, type) {
      this.exportDate.choiceDay = "";
      this.exportDate.choiceMonth = "";
      this.exportDate.choiceYear = "";
      this.periodValue = [];
      if (date == "isShowDay") {
        this.isShowMonth = false;
        this.isShowYear = false;
        this.isPeriod = false;
      } else if (date == "isShowMonth") {
        this.isShowDay = false;
        this.isShowYear = false;
        this.isPeriod = false;
      } else if (date == "isShowYear") {
        this.isShowDay = false;
        this.isShowMonth = false;
        this.isPeriod = false;
      } else if (date == "isPeriod") {
        this.isShowDay = false;
        this.isShowYear = false;
        this.isShowMonth = false;
      }
      this[date] = !this[date];
      this.exportDate.choiceType =
        type == this.exportDate.choiceType ? "" : type;
    },
    //时间变化
    changeSelectTime(val, type) {
      if(val && type==4){
        this.exportDate.startTime = val[0];
        this.exportDate.endTime = val[1];
      }else{
        this.exportDate.startTime = "";
        this.exportDate.endTime = "";
      }
      this.getLists("data1", "getProportionList",this.exportDate);
    },
    //数据导出
    doExport(api, str, params = {}) {
      if (this.exportDate.choiceType == 3 && !this.exportDate.choiceDay) {
        return this.$message.warning("请选择日期!");
      } else if (
        this.exportDate.choiceType == 2 &&
        !this.exportDate.choiceMonth
      ) {
        return this.$message.warning("请选择月份!");
      } else if (
        this.exportDate.choiceType == 1 &&
        !this.exportDate.choiceYear
      ) {
        return this.$message.warning("请选择年份!");
      } else if (
        this.exportDate.choiceType == 4 &&
        this.periodValue.length == 0
      ) {
        return this.$message.warning("请选择时间段!");
      }
      this.$confirm("确定导出该数据吗?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          subapi._w.dataManage[api](params).then((res) => {
            const link = document.createElement("a");
            let blob = new Blob([res], {
              type: "application/vnd.ms-excel",
            });
            link.style.display = "none";
            link.href = URL.createObjectURL(blob);
            link.download = `${str}.xlsx`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
          });
        })
        .catch(() => {});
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
