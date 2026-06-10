<template>
  <div class="dataReport_main">
    <el-tabs type="border-card">
      <el-tab-pane label="RFM人群标签报表">
        <div class="flex_jsb mr15">
          <div>
            <span class="exportTip">时间筛选:</span>
            <el-date-picker
              v-model="pageOpitons.dateTime"
              type="date"
              size="mini"
              :picker-options="pickerOptions"
              value-format="yyyy-MM-dd"
              placeholder="选择日期"
              @change="changeDate"
            >
            </el-date-picker>
            <span class="exportTip" style="margin-left: 30px"
              >RFM人群标签筛选:</span
            >
            <el-select
              size="mini"
              v-model="rfmTagId"
              @change="changeRfm"
              clearable
              class="form_input"
              placeholder="请选择RFM人群标签"
            >
              <el-option
                v-for="ele in rfmTagList"
                :key="ele.id"
                :label="ele.name"
                :value="ele.id"
              >
              </el-option>
            </el-select>
          </div>
          <div>
            <el-date-picker
              style="width: 300px;margin-right:15px;"
              v-model="rangeTime"
              type="daterange"
              size="mini"
              :default-time="['00:00:00', '23:59:59']"
              value-format="yyyy-MM-dd HH:mm:ss"
              range-separator="~"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
            >
            </el-date-picker>
            <el-button type="primary" size="mini" @click="submitForm">生成标签</el-button>
            <el-button
              type="primary"
              size="mini"
              @click="
                doExport('exportRfmList', 'RFM人群标签报表', {
                  dateTime: pageOpitons.dateTime,
                })
              "
              >导出数据</el-button
            >
          </div>
        </div>
        <div class="mr15">
          <span class="exportTip mr50"
            >当天R值中位数：<span style="color: #f56c6c">{{
              rfmObj.rvalueMedian
            }}</span></span
          >
          <span class="exportTip mr50"
            >当天F1值中位数：<span style="color: #f56c6c">{{
              rfmObj.f1ValueMedian
            }}</span></span
          >
          <span class="exportTip mr50"
            >当天F2值中位数：<span style="color: #f56c6c">{{
              rfmObj.f2ValueMedian
            }}</span></span
          >
          <span class="exportTip mr50"
            >当天M值中位数：<span style="color: #f56c6c">{{
              rfmObj.mvalueMedian
            }}</span></span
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
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script>
var moment = require("moment");
import subapi from "@/api/subapi";
import common from "./mixins/common";
import XtTable from "_c/XtTable/index";
export default {
  props: {},
  mixins: [common],
  data() {
    return {
      data: [],
      total: 0,
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
        dateTime: "",
        rfmTagId: "",
      },
      rfmObj: {},
      rfmTagList: [],
      rangeTime:[],
      rfmTagId: "",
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
          title: "所选日期",
          key: "dateTime",
          width: 150,
          align: "center",
        },
        {
          title: "用户昵称",
          key: "nickName",
          width: 150,
          align: "center",
        },
        {
          title: "openid",
          key: "openid",
          width: 250,
          align: "center",
        },
        {
          title: "门店名称",
          key: "storeName",
          width: 160,
          align: "center",
          formatter: function (row) {
            return row.storeName ? row.storeName : "暂无";
          },
        },
        {
          title: "门店ID",
          key: "storeId",
          minWidth: 150,
          align: "center",
          formatter: function (row) {
            return row.storeId ? row.storeId : "暂无";
          },
        },

        {
          title: "RFM人群标签",
          key: "rfmTagName",
          minWidth: 150,
          align: "center",
          formatter: function (row) {
            return row.rfmTagName ? row.rfmTagName : "暂无";
          },
        },
        {
          title: "用户当前RFM人群标签(每日凌晨1点按上一天数据自动更新)",
          key: "rfmTagName",
          width: 220,
          align: "center",
        },
        {
          title: "上次登录时间",
          key: "loginTime",
          width: 150,
          align: "center",
        },
        {
          title: "所选日期距上次登录时间间隔天数",
          key: "recentDays",
          width: 150,
          align: "center",
        },
        {
          title: "R值(登录间隔天数)",
          key: "rvalue",
          width: 150,
          align: "center",
        },
        {
          title: "登录频次/上一天",
          key: "loginNumber",
          width: 150,
          align: "center",
        },
        {
          title: "登录频次F1值",
          key: "f1Value",
          width: 110,
          align: "center",
        },
        {
          title: "获得积分项目的互动频次/上一天",
          key: "integralNumber",
          width: 150,
          align: "center",
        },
        {
          title: "获得积分项目的互动频次F2值",
          key: "f2Value",
          width: 150,
          align: "center",
        },
        {
          title: "F总值(仅当F1与F2都为高时,F为高)",
          key: "fvalue",
          width: 150,
          align: "center",
        },
        {
          title: "转发/积分",
          key: "forward",
          width: 100,
          align: "center",
        },
        {
          title: "评论/积分",
          key: "reply",
          width: 100,
          align: "center",
        },
        {
          title: "首次发布内容奖励/积分",
          key: "record",
          width: 150,
          align: "center",
        },
        {
          title: "官方推荐/积分",
          key: "officialThumbsUp",
          width: 100,
          align: "center",
        },
        {
          title: "完善资料/积分",
          key: "improveInformation",
          width: 100,
          align: "center",
        },
        {
          title: "深注册/积分",
          key: "deepRegistration",
          width: 100,
          align: "center",
        },
        {
          title: "日常签到/积分",
          key: "dailyCheckIn",
          width: 100,
          align: "center",
        },
        {
          title: "连续签到7天/积分",
          key: "signInSevenDays",
          width: 120,
          align: "center",
        },
        {
          title: "连续签到14天/积分",
          key: "signInFourteenDays",
          width: 130,
          align: "center",
        },
        {
          title: "连续签到30天/积分",
          key: "signInThirtyDays",
          width: 130,
          align: "center",
        },
        {
          title: "关注1位内容作者/积分",
          key: "follow",
          width: 150,
          align: "center",
        },
        {
          title: "每日评论10篇内容/积分",
          key: "tenComments",
          width: 140,
          align: "center",
        },
        {
          title: "日常发布图文稿件1篇/积分",
          key: "graphicRecord",
          width: 160,
          align: "center",
        },
        {
          title: "日常发布视频稿件1篇/积分",
          key: "videoRecord",
          width: 160,
          align: "center",
        },
        {
          title: "每月连续发布稿件天数>=7/积分",
          key: "publicationDays",
          width: 200,
          align: "center",
        },

        {
          title: "邀请5位成功注册/积分",
          key: "inviteFiveRegister",
          width: 150,
          align: "center",
        },

        {
          title: "新秀/积分",
          key: "rookie",
          width: 100,
          align: "center",
        },

        {
          title: "达人/积分",
          key: "talent",
          width: 100,
          align: "center",
        },

        {
          title: "王者/积分",
          key: "king",
          width: 100,
          align: "center",
        },

        {
          title: "珍珠币变动/积分",
          key: "easterEggs",
          width: 100,
          align: "center",
        },

        {
          title: "每月连续发布稿件天数>=15/积分",
          key: "continuityFifteenDays",
          width: 200,
          align: "center",
        },

        {
          title: "抽奖/积分",
          key: "luckDraw",
          width: 100,
          align: "center",
        },

        {
          title: "集赞/积分",
          key: "collectionPraise",
          width: 100,
          align: "center",
        },

        {
          title: "拉新/积分",
          key: "pullNew",
          width: 100,
          align: "center",
        },

        {
          title: "排行榜/积分",
          key: "rankingList",
          width: 100,
          align: "center",
        },
        {
          title: "问卷调查/积分",
          key: "questionnaire",
          width: 100,
          align: "center",
        },
        {
          title: "盲盒/积分",
          key: "blindBox",
          width: 100,
          align: "center",
        },
        {
          title: "24好玩/积分",
          key: "twentyFourFun",
          width: 100,
          align: "center",
        },
        {
          title: "每日发文/积分",
          key: "dailyPosting",
          width: 100,
          align: "center",
        },
        {
          title: "话题广场/积分",
          key: "topic",
          width: 100,
          align: "center",
        },
        {
          title: "收藏文稿/积分",
          key: "collection",
          width: 100,
          align: "center",
        },

        {
          title: "完成核销/积分",
          key: "completeWriteOff",
          width: 100,
          align: "center",
        },
        {
          title: "砍价/积分",
          key: "haggle",
          width: 100,
          align: "center",
        },
        {
          title: "拼团/积分",
          key: "collage",
          width: 100,
          align: "center",
        },
        {
          title: "二级分销/积分",
          key: "distribution",
          width: 100,
          align: "center",
        },
        {
          title: "评论官方稿件额外奖励/积分",
          key: "officialRecordIntegral",
          width: 120,
          align: "center",
        },
        {
          title: "所选日期前一天获得积分总数",
          key: "integralCount",
          width: 180,
          align: "center",
        },
        {
          title: "M值(前一天获得积分总数)",
          key: "mvalue",
          width: 180,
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
      var dateTime = new Date(new Date().getTime() - 24 * 60 * 60 * 1000); //当前日期前一天
      dateTime = moment(dateTime).format("YYYY-MM-DD");
      this.pageOpitons.dateTime = new Date(new Date().getTime());
      this.getDatas("data", "getRfmList", this.pageOpitons);
      this.getRfmTagList();
      this.getRfmDto(dateTime);
    },
    changeDate(e) {
      if (e) {
        this.getDatas("data", "getRfmList", this.pageOpitons);
      }
    },
    changeRfm(e) {
      this.pageOpitons.rfmTagId = e;
      this.pageOpitons.currpage = 1;
      this.pageOpitons.pagesize = 10;
      this.$refs.tableRef.resetPage();
      this.getDatas("data", "getRfmList", this.pageOpitons);
    },
    getData(val) {
      if (val) {
        this.pageOpitons.currpage = val.currpage;
        this.pageOpitons.pagesize = val.pagesize;
        this.getDatas("data", "getRfmList", this.pageOpitons);
      }
    },
    getDatas(val1, val2, params = {}) {
      this.$store.commit("user/SET_MINITABLELOADING", true);
      subapi._w.dataManage[val2](params).then((res) => {
        if (res.err === 0) {
          this.$store.commit("user/SET_MINITABLELOADING", false);
          this[val1] = res.data.list;
          this.total = res.data.total;
        }
      });
    },
    submitForm(){
      if(!this.rangeTime||this.rangeTime.length==0){
        return this.$message.error("请先选择时间段!")
      }
      let obj = {
        startTime:this.rangeTime[0],
        endTime:this.rangeTime[1],
      }
      subapi._w.dataManage.getRfmList(obj).then((res) => {
        if (res.err === 0) {
          this.$message.success(res.msg);
        }
      });
    },
    getRfmTagList() {
      subapi._w.activityManage.getRfmTagList({}).then((res) => {
        if (res.err === 0) {
          this.rfmTagList = res.data.list;
        }
      });
    },
    getRfmDto(dateTime) {
      subapi._w.dataManage.getRfmDto({ dateTime }).then((res) => {
        if (res.err === 0) {
          this.rfmObj = res.data;
        }
      });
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
  .mr50 {
    margin-right: 50px;
  }
}
</style>
