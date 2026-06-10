<template>
  <div class="dataReport_main">
    <el-tabs type="border-card" @tab-click="changeTabs">
      <el-tab-pane label="每日共授予珍珠币数量">
        <div class="mb15">
          <span class="exportTip"
            >当前所有用户珍珠币总数:
            <span style="color: #f56c6c">{{ integralTotal }}</span></span
          >
        </div>
        <div class="flex_jsb mb15">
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
            @click="
              doExport('exportDailyIntegral', '每日共授予珍珠币数量表', {
                integralProperty: 1,
                ...exportDate,
              })
            "
            >导出数据</el-button
          >
        </div>
        <xt-table :columns="column1" :data="data1"> </xt-table>
        <div class="exportTip" style="margin: 15px 0">当日积分明细:</div>
        <xt-table
          :columns="column4"
          :data="data4"
          :total="total"
          :isShowPagination="true"
          @on-change="getData"
        >
        </xt-table>
      </el-tab-pane>
      <el-tab-pane label="每日共消耗珍珠币数量">
        <div class="mb15">
          <span class="exportTip"
            >当前所有用户珍珠币总数:
            <span style="color: #f56c6c">{{ integralTotal }}</span></span
          >
        </div>
        <div class="flex_jsb mb15">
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
            @click="
              doExport('exportDailyIntegral', '每日共消耗珍珠币数量表', {
                integralProperty: 2,
                ...exportDate,
              })
            "
            >导出数据</el-button
          >
        </div>
        <xt-table :columns="column2" :data="data2"> </xt-table>
      </el-tab-pane>
      <el-tab-pane label="深注册用户珍珠币排名">
        <div style="text-align: right; margin-bottom: 15px">
          <el-button
            type="primary"
            size="mini"
            @click="doExport('exportDeepIntegral', '深注册用户珍珠币排名表')"
            >导出数据</el-button
          >
        </div>
        <xt-table :columns="column3" :data="data3" :maxheight="maxheight"> </xt-table>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script>
var moment = require("moment");
import subapi from "@/api/subapi";
import XtTable from "_c/XtTable/index";
import { formatDateTime } from "@/utils/utils.js";
import { IntegralType } from "@/utils/formatterConfig.js";
export default {
  props: {},
  data() {
    return {
      integralTotal: 0,
      data1: [],
      data2: [],
      data3: [],
      data4: [],
      total: 0,
      periodValue: [],
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
        startTime: "",
        endTime: "",
      },
      exportDate: {
        choiceType: "",
        choiceDay: "", //日
        choiceMonth: "", //月
        choiceYear: "", //年
        startTime: "",
        endTime: "",
      },
      isShowDay: false,
      isShowMonth: false,
      isShowYear: false,
      isPeriod: false, //时间段
      tabIndex: "0",
      maxheight: 0,
    };
  },
  computed: {
    column1() {
      let arr = [
        {
          title: "日期",
          key: "dateTime",
          width: 120,
          align: "center",
        },
        {
          title: "每日授予珍珠币数量",
          key: "awardedDaily",
          width: 160,
          align: "center",
        },
        {
          title: "转发",
          key: "forward",
          width: 80,
          align: "center",
        },
        {
          title: "转发占比",
          key: "forwardProportion",
          width: 80,
          align: "center",
          formatter: function (row) {
            return row.forwardProportion ? row.forwardProportion + "%" : "0";
          },
        },
        {
          title: "评论",
          key: "reply",
          width: 80,
          align: "center",
        },
        {
          title: "评论占比",
          key: "replyProportion",
          width: 80,
          align: "center",
          formatter: function (row) {
            return row.replyProportion ? row.replyProportion + "%" : "0";
          },
        },
        {
          title: "首次发布内容奖励",
          key: "record",
          width: 150,
          align: "center",
        },
        {
          title: "首次发布内容奖励占比",
          key: "recordProportion",
          width: 170,
          align: "center",
          formatter: function (row) {
            return row.recordProportion ? row.recordProportion + "%" : "0";
          },
        },
        {
          title: "官方推荐",
          key: "officialThumbsUp",
          width: 90,
          align: "center",
        },
        {
          title: "官方推荐占比",
          key: "officialThumbsUpProportion",
          width: 120,
          align: "center",
          formatter: function (row) {
            return row.officialThumbsUpProportion
              ? row.officialThumbsUpProportion + "%"
              : "0";
          },
        },
        {
          title: "完善资料",
          key: "improveInformation",
          width: 90,
          align: "center",
        },
        {
          title: "完善资料占比",
          key: "improveInformationProportion",
          width: 120,
          align: "center",
          formatter: function (row) {
            return row.improveInformationProportion
              ? row.improveInformationProportion + "%"
              : "0";
          },
        },
        {
          title: "深注册",
          key: "deepRegistration",
          width: 80,
          align: "center",
        },
        {
          title: "深注册占比",
          key: "deepRegistrationProportion",
          width: 110,
          align: "center",
          formatter: function (row) {
            return row.deepRegistrationProportion
              ? row.deepRegistrationProportion + "%"
              : "0";
          },
        },
        {
          title: "日常签到",
          key: "dailyCheckIn",
          width: 90,
          align: "center",
        },
        {
          title: "日常签到占比",
          key: "dailyCheckInProportion",
          width: 120,
          align: "center",
          formatter: function (row) {
            return row.dailyCheckInProportion
              ? row.dailyCheckInProportion + "%"
              : "0";
          },
        },
        {
          title: "连续签到7天",
          key: "signInSevenDays",
          width: 120,
          align: "center",
        },
        {
          title: "连续签到7天占比",
          key: "signInSevenDaysProportion",
          width: 140,
          align: "center",
          formatter: function (row) {
            return row.signInSevenDaysProportion
              ? row.signInSevenDaysProportion + "%"
              : "0";
          },
        },
        {
          title: "连续签到14天",
          key: "signInFourteenDays",
          width: 130,
          align: "center",
        },
        {
          title: "连续签到14天占比",
          key: "signInFourteenDaysProportion",
          width: 140,
          align: "center",
          formatter: function (row) {
            return row.signInFourteenDaysProportion
              ? row.signInFourteenDaysProportion + "%"
              : "0";
          },
        },
        {
          title: "连续签到30天",
          key: "signInThirtyDays",
          width: 130,
          align: "center",
        },
        {
          title: "连续签到30天占比",
          key: "signInThirtyDaysProportion",
          width: 140,
          align: "center",
          formatter: function (row) {
            return row.signInThirtyDaysProportion
              ? row.signInThirtyDaysProportion + "%"
              : "0";
          },
        },
        {
          title: "补签",
          key: "supplementarySignature",
          width: 60,
          align: "center",
        },
        {
          title: "补签占比",
          key: "supplementarySignatureProportion",
          width: 90,
          align: "center",
          formatter: function (row) {
            return row.supplementarySignatureProportion
              ? row.supplementarySignatureProportion + "%"
              : "0";
          },
        },
        {
          title: "关注1位内容作者",
          key: "follow",
          width: 150,
          align: "center",
        },
        {
          title: "关注1位内容作者占比",
          key: "followProportion",
          width: 160,
          align: "center",
          formatter: function (row) {
            return row.followProportion ? row.followProportion + "%" : "0";
          },
        },
        {
          title: "每日评论10篇内容",
          key: "tenComments",
          width: 140,
          align: "center",
        },
        {
          title: "每日评论10篇内容占比",
          key: "tenCommentsProportion",
          width: 170,
          align: "center",
          formatter: function (row) {
            return row.tenCommentsProportion
              ? row.tenCommentsProportion + "%"
              : "0";
          },
        },
        {
          title: "日常发布图文稿件1篇",
          key: "graphicRecord",
          width: 160,
          align: "center",
        },
        {
          title: "日常发布图文稿件1篇占比",
          key: "graphicRecordProportion",
          width: 190,
          align: "center",
          formatter: function (row) {
            return row.graphicRecordProportion
              ? row.graphicRecordProportion + "%"
              : "0";
          },
        },
        {
          title: "日常发布视频稿件1篇",
          key: "videoRecord",
          width: 160,
          align: "center",
        },
        {
          title: "日常发布视频稿件1篇占比",
          key: "videoRecordProportion",
          width: 190,
          align: "center",
          formatter: function (row) {
            return row.videoRecordProportion
              ? row.videoRecordProportion + "%"
              : "0";
          },
        },
        {
          title: "每月连续发布稿件天数>=7",
          key: "publicationDays",
          width: 200,
          align: "center",
        },
        {
          title: "每月连续发布稿件天数>=7占比",
          key: "publicationDaysProportion",
          width: 220,
          align: "center",
          formatter: function (row) {
            return row.publicationDaysProportion
              ? row.publicationDaysProportion + "%"
              : "0";
          },
        },
        {
          title: "邀请5位成功注册",
          key: "inviteFiveRegister",
          width: 150,
          align: "center",
        },
        {
          title: "邀请5位成功注册占比",
          key: "inviteFiveRegisterProportion",
          width: 160,
          align: "center",
          formatter: function (row) {
            return row.inviteFiveRegisterProportion
              ? row.inviteFiveRegisterProportion + "%"
              : "0";
          },
        },
        {
          title: "新秀",
          key: "rookie",
          width: 60,
          align: "center",
        },
        {
          title: "新秀占比",
          key: "rookieProportion",
          width: 100,
          align: "center",
          formatter: function (row) {
            return row.rookieProportion ? row.rookieProportion + "%" : "0";
          },
        },
        {
          title: "达人",
          key: "talent",
          width: 60,
          align: "center",
        },
        {
          title: "达人占比",
          key: "talentProportion",
          width: 100,
          align: "center",
          formatter: function (row) {
            return row.talentProportion ? row.talentProportion + "%" : "0";
          },
        },
        {
          title: "王者",
          key: "king",
          width: 60,
          align: "center",
        },
        {
          title: "王者占比",
          key: "kingProportion",
          width: 90,
          align: "center",
          formatter: function (row) {
            return row.kingProportion ? row.kingProportion + "%" : "0";
          },
        },
        {
          title: "珍珠币变动",
          key: "easterEggs",
          width: 90,
          align: "center",
        },
        {
          title: "珍珠币变动占比",
          key: "easterEggsProportion",
          width: 120,
          align: "center",
          formatter: function (row) {
            return row.easterEggsProportion
              ? row.easterEggsProportion + "%"
              : "0";
          },
        },
        {
          title: "每月连续发布稿件天数>=15",
          key: "continuityFifteenDays",
          width: 200,
          align: "center",
        },
        {
          title: "每月连续发布稿件天数>=15占比",
          key: "continuityFifteenDaysProportion",
          width: 230,
          align: "center",
          formatter: function (row) {
            return row.continuityFifteenDaysProportion
              ? row.continuityFifteenDaysProportion + "%"
              : "0";
          },
        },
        {
          title: "抽奖",
          key: "luckDraw",
          width: 60,
          align: "center",
        },
        {
          title: "抽奖占比",
          key: "luckDrawProportion",
          width: 100,
          align: "center",
          formatter: function (row) {
            return row.luckDrawProportion ? row.luckDrawProportion + "%" : "0";
          },
        },
        {
          title: "集赞",
          key: "collectionPraise",
          width: 60,
          align: "center",
        },
        {
          title: "集赞占比",
          key: "collectionPraiseProportion",
          width: 100,
          align: "center",
          formatter: function (row) {
            return row.collectionPraiseProportion
              ? row.collectionPraiseProportion + "%"
              : "0";
          },
        },
        {
          title: "拉新",
          key: "pullNew",
          width: 60,
          align: "center",
        },
        {
          title: "拉新占比",
          key: "pullNewProportion",
          width: 100,
          align: "center",
          formatter: function (row) {
            return row.pullNewProportion ? row.pullNewProportion + "%" : "0";
          },
        },
        {
          title: "排行榜",
          key: "rankingList",
          width: 70,
          align: "center",
        },
        {
          title: "排行榜占比",
          key: "rankingListProportion",
          width: 110,
          align: "center",
          formatter: function (row) {
            return row.rankingListProportion
              ? row.rankingListProportion + "%"
              : "0";
          },
        },
        {
          title: "问卷调查",
          key: "questionnaire",
          width: 100,
          align: "center",
        },
        {
          title: "问卷调查占比",
          key: "questionnaireProportion",
          width: 120,
          align: "center",
          formatter: function (row) {
            return row.questionnaireProportion
              ? row.questionnaireProportion + "%"
              : "0";
          },
        },
        {
          title: "盲盒",
          key: "blindBox",
          width: 100,
          align: "center",
        },
        {
          title: "盲盒占比",
          key: "blindBoxProportion",
          width: 100,
          align: "center",
          formatter: function (row) {
            return row.blindBoxProportion ? row.blindBoxProportion + "%" : "0";
          },
        },
        {
          title: "24好玩",
          key: "twentyFourFun",
          width: 100,
          align: "center",
        },
        {
          title: "24好玩占比",
          key: "twentyFourFunProportion",
          width: 100,
          align: "center",
          formatter: function (row) {
            return row.twentyFourFunProportion
              ? row.twentyFourFunProportion + "%"
              : "0";
          },
        },
        {
          title: "每日发文",
          key: "dailyPosting",
          width: 100,
          align: "center",
        },
        {
          title: "每日发文占比",
          key: "dailyPostingProportion",
          width: 130,
          align: "center",
          formatter: function (row) {
            return row.dailyPostingProportion
              ? row.dailyPostingProportion + "%"
              : "0";
          },
        },
        {
          title: "话题广场",
          key: "topic",
          width: 100,
          align: "center",
        },
        {
          title: "话题广场占比",
          key: "topicProportion",
          width: 130,
          align: "center",
          formatter: function (row) {
            return row.topicProportion ? row.topicProportion + "%" : "0";
          },
        },
        {
          title: "收藏文稿",
          key: "collection",
          width: 100,
          align: "center",
        },
        {
          title: "收藏文稿占比",
          key: "collectionProportion",
          width: 130,
          align: "center",
          formatter: function (row) {
            return row.collectionProportion
              ? row.collectionProportion + "%"
              : "0";
          },
        },
        {
          title: "完成核销",
          key: "completeWriteOff",
          width: 100,
          align: "center",
        },
        {
          title: "完成核销占比",
          key: "completeWriteOffProportion",
          width: 130,
          align: "center",
          formatter: function (row) {
            return row.completeWriteOffProportion
              ? row.completeWriteOffProportion + "%"
              : "0";
          },
        },
        {
          title: "砍价",
          key: "haggle",
          width: 100,
          align: "center",
        },
        {
          title: "砍价占比",
          key: "haggleProportion",
          width: 130,
          align: "center",
          formatter: function (row) {
            return row.haggleProportion ? row.haggleProportion + "%" : "0";
          },
        },
        {
          title: "拼团",
          key: "collage",
          width: 100,
          align: "center",
        },
        {
          title: "拼团占比",
          key: "collageProportion",
          width: 130,
          align: "center",
          formatter: function (row) {
            return row.collageProportion ? row.collageProportion + "%" : "0";
          },
        },
        {
          title: "二级分销",
          key: "distribution",
          width: 100,
          align: "center",
        },
        {
          title: "二级分销占比",
          key: "distributionProportion",
          width: 130,
          align: "center",
          formatter: function (row) {
            return row.distributionProportion
              ? row.distributionProportion + "%"
              : "0";
          },
        },
        {
          title: "评论官方稿件额外奖励",
          key: "officialRecordIntegral",
          width: 100,
          align: "center",
        },
        {
          title: "评论官方稿件额外奖励占比",
          key: "officialRecordIntegralProportion",
          width: 130,
          align: "center",
          formatter: function (row) {
            return row.officialRecordIntegralProportion
              ? row.officialRecordIntegralProportion + "%"
              : "0";
          },
        }
      ];
      return arr;
    },
    column2() {
      let arr = [
        {
          title: "日期",
          key: "dateTime",
          minWidth: 120,
          align: "center",
        },
        {
          title: "每日消耗珍珠币数量",
          key: "awardedDaily",
          width: 160,
          align: "center",
        },
        {
          title: "礼品兑换",
          key: "exchangeGifts",
          width: 120,
          align: "center",
        },
        {
          title: "礼品兑换占比",
          key: "exchangeGiftsProportion",
          width: 160,
          align: "center",
          formatter: function (row) {
            return row.exchangeGiftsProportion
              ? row.exchangeGiftsProportion + "%"
              : "0";
          },
        },
        {
          title: "补签",
          key: "supplementarySignature",
          width: 120,
          align: "center",
        },
        {
          title: "补签占比",
          key: "supplementarySignatureProportion",
          width: 120,
          align: "center",
          formatter: function (row) {
            return row.supplementarySignatureProportion
              ? row.supplementarySignatureProportion + "%"
              : "0";
          },
        },
        {
          title: "珍珠币变动",
          key: "easterEggs",
          width: 120,
          align: "center",
        },
        {
          title: "珍珠币变动占比",
          key: "easterEggsProportion",
          width: 120,
          align: "center",
          formatter: function (row) {
            return row.easterEggsProportion
              ? row.easterEggsProportion + "%"
              : "0";
          },
        },
        {
          title: "抽奖",
          key: "luckDraw",
          width: 120,
          align: "center",
        },
        {
          title: "抽奖占比",
          key: "luckDrawProportion",
          width: 120,
          align: "center",
          formatter: function (row) {
            return row.luckDrawProportion ? row.luckDrawProportion + "%" : "0";
          },
        },
        {
          title: "盲盒",
          key: "blindBox",
          width: 100,
          align: "center",
        },
        {
          title: "盲盒占比",
          key: "blindBoxProportion",
          width: 100,
          align: "center",
          formatter: function (row) {
            return row.blindBoxProportion ? row.blindBoxProportion + "%" : "0";
          },
        },
        {
          title: "24好玩",
          key: "twentyFourFun",
          width: 100,
          align: "center",
        },
        {
          title: "24好玩占比",
          key: "twentyFourFunProportion",
          width: 100,
          align: "center",
          formatter: function (row) {
            return row.twentyFourFunProportion
              ? row.twentyFourFunProportion + "%"
              : "0";
          },
        },
        {
          title: "每日发文",
          key: "dailyPosting",
          width: 100,
          align: "center",
        },
        {
          title: "每日发文占比",
          key: "dailyPostingProportion",
          width: 130,
          align: "center",
          formatter: function (row) {
            return row.dailyPostingProportion
              ? row.dailyPostingProportion + "%"
              : "0";
          },
        },
        {
          title: "话题广场",
          key: "topic",
          width: 100,
          align: "center",
        },
        {
          title: "话题广场占比",
          key: "topicProportion",
          width: 130,
          align: "center",
          formatter: function (row) {
            return row.topicProportion ? row.topicProportion + "%" : "0";
          },
        },
        {
          title: "收藏文稿",
          key: "collection",
          width: 100,
          align: "center",
        },
        {
          title: "收藏文稿占比",
          key: "collectionProportion",
          width: 130,
          align: "center",
          formatter: function (row) {
            return row.collectionProportion
              ? row.collectionProportion + "%"
              : "0";
          },
        },
        {
          title: "完成核销",
          key: "completeWriteOff",
          width: 100,
          align: "center",
        },
        {
          title: "完成核销占比",
          key: "completeWriteOffProportion",
          width: 130,
          align: "center",
          formatter: function (row) {
            return row.completeWriteOffProportion
              ? row.completeWriteOffProportion + "%"
              : "0";
          },
        },
        {
          title: "新品预约",
          key: "newOrder",
          width: 100,
          align: "center",
        },
        {
          title: "新品预约占比",
          key: "newOrderProportion",
          width: 130,
          align: "center",
          formatter: function (row) {
            return row.newOrderProportion ? row.newOrderProportion + "%" : "0";
          },
        },
        {
          title: "护理预约",
          key: "nursing",
          width: 100,
          align: "center",
        },
        {
          title: "护理预约占比",
          key: "nursingProportion",
          width: 130,
          align: "center",
          formatter: function (row) {
            return row.nursingProportion ? row.nursingProportion + "%" : "0";
          },
        },
      ];
      return arr;
    },
    column3() {
      let arr = [
        {
          title: "用户昵称",
          key: "nickName",
          minWidth: 150,
          align: "center",
        },
        {
          title: "用户openid",
          key: "userId",
          minWidth: 150,
          align: "center",
        },
        {
          title: "门店名称",
          key: "storeName",
          minWidth: 150,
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
          title: "累计获得珍珠币",
          key: "accumulatedIntegral",
          width: 140,
          align: "center",
        },
        {
          title: "现有珍珠币",
          key: "currentIntegral",
          width: 150,
          sortable: true,
          align: "center",
        },
      ];
      return arr;
    },
    column4() {
      let arr = [
        {
          title: "用户昵称",
          key: "nickName",
          align: "center",
          minWidth: 150,
          searchable: false,
          formatter: function (row) {
            return row.nickName ? decodeURIComponent(row.nickName) : "未知";
          },
        },
        {
          title: "来源",
          key: "integralType",
          minWidth: 150,
          align: "center",
          searchable: false,
          formatter: function (row) {
            return IntegralType[row.integralType];
          },
        },
        {
          title: "获得积分",
          key: "score",
          width: 120,
          sortable: true,
          align: "center",
        },
        {
          title: "当前积分",
          key: "currentIntegral",
          width: 120,
          sortable: true,
          align: "center",
        },
        {
          title: "累计获得积分",
          key: "accumulatedIntegral",
          width: 140,
          sortable: true,
          align: "center",
        },
        {
          title: "累计消耗积分",
          key: "accumulatedConsumeIntegral",
          width: 140,
          sortable: true,
          align: "center",
          formatter: function (row) {
            return row.accumulatedConsumeIntegral
              ? row.accumulatedConsumeIntegral
              : 0;
          },
        },
        {
          title: "记录时间",
          key: "createAt",
          minWidth: 180,
          sortable: true,
          searchable: false,
          align: "center",
          searchtype: "dateTimeRange",
          formatter: function (row) {
            return formatDateTime(row.createAt);
          },
        },
        {
          title: "手机号",
          key: "phone",
          width: 150,
          sortable: false,
          searchable: false,
          align: "center",
          formatter: function (row) {
            return row.phone ? row.phone : "暂无";
          },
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
      var dateTime = new Date(new Date().getTime()); //当前日期前一天
      this.pageOpitons.startTime = moment(dateTime).format(
        "YYYY-MM-DD 00:00:00"
      );
      this.pageOpitons.endTime = moment(dateTime).format("YYYY-MM-DD 23:59:59");
      this.getSelectSumIntegral();
      this.getDatas("data1", "getIntegralLists", { integralProperty: 1 });
      this.getDatas("data2", "getIntegralLists", { integralProperty: 2 });
      this.getDatas("data3", "getDeepIntegralRanking");
      this.getIntegralDetail();
    },
    getDatas(val1, val2, params = {}) {
      if (val1 == "data1")
        this.$store.commit("user/SET_MINITABLELOADING", true);
      subapi._w.dataManage[val2](params).then((res) => {
        if (res.err === 0) {
          if (val1 == "data1")
            this.$store.commit("user/SET_MINITABLELOADING", false);
          this[val1] = res.data.list;
        }
      });
    },
    getData(val) {
      if (val) {
        Object.assign(this.pageOpitons, val);
        // this.pageOpitons = val;
        this.getIntegralDetail();
      }
    },
    //分页获取积分明细
    getIntegralDetail() {
      subapi._w.integralManage
        .getIntegralRecord(this.pageOpitons)
        .then((res) => {
          if (res.err === 0) {
            this.data4 = res.data.list;
            this.total = res.data.total;
          }
        });
    },
    //获取当前所有用户珍珠币总数
    getSelectSumIntegral() {
      subapi._w.dataManage.getSelectSumIntegral({}).then((res) => {
        if (res.err === 0) {
          this.integralTotal = res.data;
        }
      });
    },
    changeTabs(e) {
      if (e.index != this.tabIndex) {
        this.exportDate = this.$options.data().exportDate;
        this.isShowDay = false;
        this.isShowMonth = false;
        this.isShowYear = false;
        this.isPeriod = false;
        this.tabIndex = e.index;
      }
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
      if (val && type == 4) {
        this.exportDate.startTime = val[0];
        this.exportDate.endTime = val[1];
      } else {
        this.exportDate.startTime = "";
        this.exportDate.endTime = "";
      }
      if (this.tabIndex == 0) {
        this.getDatas("data1", "getIntegralLists", {
          integralProperty: 1,
          ...this.exportDate,
        });
      } else if (this.tabIndex == 1) {
        this.getDatas("data2", "getIntegralLists", {
          integralProperty: 2,
          ...this.exportDate,
        });
      }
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
  .mb15 {
    margin-bottom: 15px;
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
