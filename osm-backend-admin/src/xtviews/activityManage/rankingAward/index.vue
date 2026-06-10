/**
  排行榜管理
 */
<template>
  <div class="roleManage_main" v-if="isAdd">
    <div class="title">排行榜管理</div>
    <xt-table-page
      class="xt_table_page"
      :columns="columns"
      :data="datas"
      :total="total"
      tableTitle="排行榜列表"
      :route-data="routeData"
      :buttons-in-row="false"
      :showPageSize="false"
      @on-change="getData"
    >
      <template slot="tableHeaderRight">
        <el-button
          style="margin-left: 16px"
          type="primary"
          size="mini"
          @click="addAct"
          >新增排行榜</el-button
        >
      </template>
      <template slot="tableHeaderRight">
        <el-button
          style="margin-left: 16px"
          type="primary"
          size="mini"
          @click="addConfig"
          >排行榜配置</el-button
        >
      </template>
    </xt-table-page>
    <RankingList :endTime="endTime" ref="rankingListRef" />
  </div>
  <AddActivity :actParams="actParams" @closeForm="isAdd = true" v-else />
</template>

<script>
import subapi from "@/api/subapi";
import common from "../mixins/common";
import XtTablePage from "_c/XtTablePage/index";
import RankingList from "./rankingList";
import AddActivity from "../components/addActivity";
import { formatDateTime, copyUsername, exportData } from "@/utils/utils.js";
import { ActivityType, ActivityStatus } from "@/utils/formatterConfig";
export default {
  components: { XtTablePage, RankingList, AddActivity },
  mixins: [common],
  data() {
    return {
      actParams: {
        type: 4,
        id: "",
      },
      routeData: { name: "activityManage_rankingAward_index" },
      enabled: "", //启用状态
      endTime: "",
      rankList: [],
    };
  },
  computed: {
    columns() {
      let arr = [
        {
          title: "活动标题",
          key: "title",
          align: "center",
          searchable: true,
          minWidth: 200,
        },
        {
          title: "类型",
          key: "type",
          width: 200,
          align: "center",
          searchable: false,
          formatter: function (row) {
            return ActivityType[row.type];
          },
        },
        {
          title: "千人千面模板ID",
          key: "templateId",
          minWidth: 180,
          align: "center",
        },
        {
          title: "千人千面模板名称",
          key: "templateName",
          width: 150,
          align: "center",
        },
        {
          title: "活动状态",
          key: "status",
          width: 120,
          align: "center",
          searchable: false,
          textColor: function (row) {
            if (row.status == 1) {
              return "#E6A23C";
            } else if (row.status == 2) {
              return "#59C23A";
            } else {
              return "#F56C6C";
            }
          },
          formatter: function (row) {
            return ActivityStatus[row.status];
          },
        },
        {
          title: "开始时间",
          key: "startTime",
          width: 200,
          sortable: true,
          align: "center",
          searchtype: "daterange",
          formatter: function (row) {
            return formatDateTime(row.startTime);
          },
        },
        {
          title: "结束时间",
          key: "endTime",
          width: 200,
          sortable: true,
          align: "center",
          searchtype: "daterange",
          formatter: function (row) {
            return formatDateTime(row.endTime);
          },
        },
        {
          title: "更新时间",
          key: "updateAt",
          width: 180,
          sortable: true,
          align: "center",
          searchtype: "daterange",
          formatter: function (row) {
            return row.updateAt ? formatDateTime(row.updateAt) : "无";
          },
        },
        {
          title: "操作",
          key: "handleBtn",
          width: 250,
          align: "center",
          render: (h, params) => {
            let btns = [];
            let btn0 = h(
              "el-button",
              {
                props: { size: "mini", type: "text" },
                on: {
                  click: () => {
                    let str = `/pages/activity/leaderBoard?id=${params.row.id}`;
                    this.copyUsername(str);
                  },
                },
              },
              "复制链接"
            );
            let btn1 = h(
              "el-button",
              {
                props: { size: "small", type: "text" },
                on: {
                  click: () => {
                    this.endTime = params.row.endTime;
                    this.$refs.rankingListRef.openDialog({
                      activityId: params.row.id,
                    });
                  },
                },
              },
              "排行榜名单"
            );
            let btn2 = h(
              "el-button",
              {
                props: { size: "small", type: "text" },
                on: {
                  click: () => {
                    this.actParams = {
                      id: params.row.id,
                      type: 4,
                    };
                    this.isAdd = false;
                  },
                },
              },
              "编辑"
            );
            let btn3 = h(
              "el-button",
              {
                props: { size: "small", type: "text" },
                on: {
                  click: () => {
                    this.delActivity(params.row.id);
                  },
                },
              },
              "删除"
            );
            let btn4 = h(
              "el-button",
              {
                props: { size: "small", type: "text" },
                on: {
                  click: () => {
                    this.onExport({
                      activityId: params.row.id,
                      type: 2,
                    });
                  },
                },
              },
              "兑奖记录导出"
            );
            let btn5 = h(
              "el-button",
              {
                props: { size: "mini", type: "text" },
                on: {
                  click: () => {
                    this.$router.push({
                      name: "monitorReport_activityMonitor_index",
                      params: { id: params.row.id },
                    });
                  },
                },
              },
              "监测"
            );
            let btn6 = h(
              "el-button",
              {
                props: {
                  size: "small",
                  type: "text",
                },
                on: {
                  click: () => {
                    if (params.row.urlShort) {
                      this.copyUsername(params.row.urlShort);
                    } else {
                      this.creatUrlShort({
                        path: "/pages/activity/leaderBoard",
                        id: params.row.id,
                      });
                    }
                  },
                },
              },
              "活动短链"
            );
            btns = [btn0, btn1, btn2, btn3, btn4, btn5, btn6];
            return h("div", btns);
          },
        },
      ];
      return arr;
    },
  },
  created() {},
  methods: {
    getData(val) {
      if (val) {
        this.pageOpitons = val;
        this.pageOpitons.type = 4;
        this.getDatas();
      }
    },
    // 跳转排行榜配置页
    addConfig() {
      this.$router.push({ name: "activityManage_rankingAward_configList" });
    },
    // 新增活动
    addAct() {
      this.isAdd = false;
      this.actParams = {
        id: "s",
        type: 4,
      };
    },
    onExport(obj) {
      this.exportData(this, "activityManage", "exportAwarded", obj, "兑奖记录");
    },
    copyUsername,
    exportData,
  },
};
</script>
<style lang="scss" scoped>
.roleManage_main {
  padding: 0 14px;
}
</style>
