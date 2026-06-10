<template>
  <div class="dataReport_main">
    <el-tabs type="border-card">
      <el-tab-pane label="稿件数据">
        <div class="btnBox">
          <el-button
            type="primary"
            size="mini"
            @click="doExport('exportStatistics', '稿件报表')"
            >导出数据</el-button
          >
        </div>
        <xt-table :columns="column1" :data="data1"> </xt-table>
      </el-tab-pane>
      <el-tab-pane label="用户粉丝排名数据">
        <div class="btnBox">
          <el-button
            type="primary"
            size="mini"
            @click="
              doExport('exportRanking', '用户粉丝排名数据报表', { type: 1 })
            "
            >导出数据</el-button
          >
        </div>
        <xt-table :columns="column2" :data="data2" :maxheight="maxheight"> </xt-table>
      </el-tab-pane>
      <el-tab-pane label="获得官方推荐次数用户排名">
        <div class="btnBox">
          <el-button
            type="primary"
            size="mini"
            @click="
              doExport('exportRanking', '获得官方推荐次数用户排名报表', { type: 2 })
            "
            >导出数据</el-button
          >
        </div>
        <xt-table :columns="column3" :data="data3" :maxheight="maxheight"> </xt-table>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script>
import subapi from "@/api/subapi";
import common from "./mixins/common"
import XtTable from "_c/XtTable/index";
export default {
  props: {},
  mixins:[common],
  data() {
    return {
      data1: [], //稿件数据列表
      data2: [], //投稿用户粉丝排名
      data3: [], //获得官方推荐粉丝排名
      maxheight: 0,
    };
  },
  computed: {
    column1() {
      let arr = [
        {
          title: "瀑布流稿件总数",
          key: "waterfallCount",
          minWidth: 150,
          align: "center",
        },
        {
          title: "待审核稿件总数",
          key: "auditCount",
          minWidth: 150,
          align: "center",
        },
        {
          title: "审核通过稿件总数",
          key: "artificialPassCount",
          minWidth: 150,
          align: "center",
        },
        {
          title: "腾讯安全审核不通过投稿总数",
          key: "securityNoPassCount",
          minWidth: 150,
          align: "center",
        },
        {
          title: "腾讯安全审核通过投稿总数",
          key: "securityPassCount",
          minWidth: 150,
          align: "center",
        },
        {
          title: "官方发稿总数",
          key: "officialCount",
          minWidth: 150,
          align: "center",
        },
        {
          title: "官方发布上线稿件总数",
          key: "officialPassCount",
          minWidth: 150,
          align: "center",
        },
      ];
      return arr;
    },
    column2() {
      let arr = [
        {
          title: "用户名",
          key: "nickName",
          minWidth: 200,
          align: "center",
        },
        {
          title: "openid",
          key: "userId",
          minWidth: 200,
          align: "center",
        },
        {
          title: "是否为官方用户",
          key: "officialRelease",
          minWidth: 200,
          align: "center",
          formatter: function (row) {
            return row.officialRelease == 1 ? "是" : "否";
          },
        },
        {
          title: "粉丝数量",
          key: "fansCount",
          width: 200,
          align: "center",
        },
      ];
      return arr;
    },
    column3() {
      let arr = [
        {
          title: "用户名",
          key: "nickName",
          minWidth: 200,
          align: "center",
        },
        {
          title: "openid",
          key: "userId",
          minWidth: 200,
          align: "center",
        },
        {
          title: "是否为官方用户",
          key: "officialRelease",
          minWidth: 200,
          align: "center",
          formatter: function (row) {
            return row.officialRelease == 1 ? "是" : "否";
          },
        },
        {
          title: "推荐次数",
          key: "recommendCount",
          width: 200,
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
    this.maxheight = tabsH - 140;
  },
  watch: {},
  methods: {
    init() {
      this.getDatas("data1", "getSelectStatistics");
      this.getLists("data2", "getSelectFansRanking");
      this.getLists("data3", "getSelectRecommendRanking");
    },
    getDatas(val1, val2) {
      this.$store.commit("user/SET_MINITABLELOADING", true);
      subapi._w.dataManage[val2]({}).then((res) => {
        if (res.err === 0) {
          this.$store.commit("user/SET_MINITABLELOADING", false);
          this[val1] = [res.data];
        }
      });
    },
    getLists(val1, val2) {
      subapi._w.dataManage[val2]({}).then((res) => {
        if (res.err === 0) {
          this[val1] = res.data.list;
        }
      });
    }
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
  .btnBox {
    margin-bottom: 15px;
    text-align: right;
  }
}
</style>
