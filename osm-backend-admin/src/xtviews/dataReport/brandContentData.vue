<template>
  <div class="dataReport_main">
    <el-tabs type="border-card" v-model="currentTab" @tab-click="tabsChange">
      <el-tab-pane label="产品阅读次数/人数">
        <div class="btnBox">
          <el-button
            type="primary"
            size="mini"
            @click="doExport('exportDataProducts', '产品相关数据表')"
            >导出数据</el-button
          >
        </div>
        <xt-table
          :columns="column1"
          :data="data1"
          :maxheight="maxheight"
          :total="total"
          :isShowPagination="true"
          @on-change="getData"
        >
        </xt-table>
      </el-tab-pane>
      <el-tab-pane label="活动阅读次数/人数">
        <div class="btnBox">
          <el-button
            type="primary"
            size="mini"
            @click="doExport('exportDataActivity', '活动相关数据表')"
            >导出数据</el-button
          >
        </div>
        <xt-table
          :columns="column2"
          :data="data2"
          :maxheight="maxheight"
          :total="total"
          :isShowPagination="true"
          @on-change="getData"
        >
        </xt-table
      ></el-tab-pane>
      <el-tab-pane label="投稿阅读次数/人数">
        <div class="btnBox">
          <el-button
            type="primary"
            size="mini"
            @click="doExport('exportDataRecord', '投稿相关数据表')"
            >导出数据</el-button
          >
        </div>
        <xt-table
          :columns="column3"
          :data="data3"
          :maxheight="maxheight"
          :total="total"
          :isShowPagination="true"
          @on-change="getData"
        >
        </xt-table>
      </el-tab-pane>
      <el-tab-pane label="品牌故事阅读次数/人数">
        <div class="btnBox">
          <el-button
            type="primary"
            size="mini"
            @click="doExport('exportDataBrandStory', '品牌故事相关数据表')"
            >导出数据</el-button
          >
        </div>
        <xt-table
          :columns="column4"
          :data="data4"
          :maxheight="maxheight"
          :total="total"
          :isShowPagination="true"
          @on-change="getData"
        >
        </xt-table
      ></el-tab-pane>
      <el-tab-pane label="官方发布阅读量/人数排名">
        <div class="btnBox">
          <el-button
            type="primary"
            size="mini"
            @click="doExport('exportDataOfficial', '官方发布相关数据表')"
            >导出数据</el-button
          >
        </div>
        <xt-table :columns="column5" :data="data5" :maxheight="maxheight">
        </xt-table
      ></el-tab-pane>
    </el-tabs>
  </div>
</template>

<script>
import subapi from "@/api/subapi";
import common from "./mixins/common";
import XtTable from "_c/XtTable/index";
export default {
  props: {},
  mixins: [common],
  data() {
    return {
      data1: [],
      data2: [],
      data3: [],
      data4: [],
      data5: [],
      maxheight: 0,
      currentTab: 0,
      total: 0,
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
    };
  },
  computed: {
    column1() {
      let arr = [
        {
          title: "产品名称",
          key: "title",
          minWidth: 250,
          align: "center",
        },
        {
          title: "产品阅读次数",
          key: "clickCount",
          width: 150,
          sortable: true,
          align: "center",
        },
        {
          title: "产品阅读人数",
          key: "readCount",
          width: 150,
          sortable: true,
          align: "center",
        },
        {
          title: "小程序总用户人数",
          key: "totalUserCount",
          minWidth: 150,
          sortable: true,
          align: "center",
        },
        {
          title: "产品阅读人数占比小程序总用户",
          key: "totalUserProportion",
          minWidth: 150,
          align: "center",
          formatter: function (row) {
            return row.totalUserProportion
              ? row.totalUserProportion + "%"
              : "0";
          },
        },
        {
          title: "产品阅读人数中深注册用户人数",
          key: "deepUserCount",
          minWidth: 150,
          sortable: true,
          align: "center",
        },
        {
          title: "深注册用户人数占比产品阅读人数",
          key: "deepUserProportion",
          minWidth: 150,
          align: "center",
          formatter: function (row) {
            return row.deepUserProportion ? row.deepUserProportion + "%" : "0";
          },
        },
        {
          title: "产品阅读人数中浅注册用户人数",
          key: "shallowUserCount",
          minWidth: 150,
          sortable: true,
          align: "center",
        },
        {
          title: "浅注册用户人数占比产品阅读人数",
          key: "shallowUserProportion",
          minWidth: 150,
          align: "center",
          formatter: function (row) {
            return row.shallowUserProportion
              ? row.shallowUserProportion + "%"
              : "0";
          },
        },
      ];
      return arr;
    },
    column2() {
      let arr = [
        {
          title: "活动名称",
          key: "title",
          minWidth: 250,
          align: "center",
        },
        {
          title: "活动阅读次数",
          key: "clickCount",
          width: 150,
          sortable: true,
          align: "center",
        },
        {
          title: "活动阅读人数",
          key: "readCount",
          width: 150,
          sortable: true,
          align: "center",
        },
        {
          title: "小程序总用户人数",
          key: "totalUserCount",
          width: 120,
          sortable: true,
          align: "center",
        },
        {
          title: "活动阅读人数占比小程序总用户",
          key: "totalUserProportion",
          minWidth: 120,
          align: "center",
          formatter: function (row) {
            return row.totalUserProportion
              ? row.totalUserProportion + "%"
              : "0";
          },
        },
        {
          title: "活动阅读人数中深注册用户人数",
          key: "deepUserCount",
          minWidth: 150,
          sortable: true,
          align: "center",
        },
        {
          title: "深注册用户人数占比活动阅读人数",
          key: "deepUserProportion",
          minWidth: 120,
          align: "center",
          formatter: function (row) {
            return row.deepUserProportion ? row.deepUserProportion + "%" : "0";
          },
        },
        {
          title: "活动阅读人数中浅注册用户人数",
          key: "shallowUserCount",
          minWidth: 150,
          sortable: true,
          align: "center",
        },
        {
          title: "浅注册用户人数占比活动阅读人数",
          key: "shallowUserProportion",
          minWidth: 120,
          align: "center",
          formatter: function (row) {
            return row.shallowUserProportion
              ? row.shallowUserProportion + "%"
              : "0";
          },
        },
      ];
      return arr;
    },
    column3() {
      let arr = [
        {
          title: "稿件名称",
          key: "title",
          minWidth: 250,
          align: "center",
          showOverflowTooltip: true,
        },
        {
          title: "稿件阅读次数",
          key: "clickCount",
          width: 150,
          sortable: true,
          align: "center",
        },
        {
          title: "稿件阅读人数",
          key: "readCount",
          width: 150,
          sortable: true,
          align: "center",
        },
        {
          title: "小程序总用户人数",
          key: "totalUserCount",
          width: 120,
          sortable: true,
          align: "center",
        },
        {
          title: "稿件阅读人数占比小程序总用户",
          key: "totalUserProportion",
          minWidth: 120,
          align: "center",
          formatter: function (row) {
            return row.totalUserProportion
              ? row.totalUserProportion + "%"
              : "0";
          },
        },
        {
          title: "稿件阅读人数中深注册用户人数",
          key: "deepUserCount",
          minWidth: 150,
          sortable: true,
          align: "center",
        },
        {
          title: "深注册用户人数占比稿件阅读人数",
          key: "deepUserProportion",
          minWidth: 120,
          align: "center",
          formatter: function (row) {
            return row.deepUserProportion ? row.deepUserProportion + "%" : "0";
          },
        },
        {
          title: "稿件阅读人数中浅注册用户人数",
          key: "shallowUserCount",
          minWidth: 150,
          sortable: true,
          align: "center",
        },
        {
          title: "浅注册用户人数占比稿件阅读人数",
          key: "shallowUserProportion",
          minWidth: 120,
          align: "center",
          formatter: function (row) {
            return row.shallowUserProportion
              ? row.shallowUserProportion + "%"
              : "0";
          },
        },
      ];
      return arr;
    },
    column4() {
      let arr = [
        {
          title: "品牌故事标题",
          key: "title",
          minWidth: 250,
          align: "center",
        },
        {
          title: "品牌故事阅读次数",
          key: "clickCount",
          width: 160,
          sortable: true,
          align: "center",
        },
        {
          title: "品牌故事阅读人数",
          key: "readCount",
          width: 160,
          sortable: true,
          align: "center",
        },
        {
          title: "小程序总用户人数",
          key: "totalUserCount",
          width: 120,
          sortable: true,
          align: "center",
        },
        {
          title: "品牌故事阅读人数占比小程序总用户",
          key: "totalUserProportion",
          minWidth: 120,
          align: "center",
          formatter: function (row) {
            return row.totalUserProportion
              ? row.totalUserProportion + "%"
              : "0";
          },
        },
        {
          title: "品牌故事阅读人数中深注册用户人数",
          key: "deepUserCount",
          minWidth: 150,
          sortable: true,
          align: "center",
        },
        {
          title: "深注册用户人数占比品牌故事阅读人数",
          key: "deepUserProportion",
          minWidth: 150,
          align: "center",
          formatter: function (row) {
            return row.deepUserProportion ? row.deepUserProportion + "%" : "0";
          },
        },
        {
          title: "品牌故事阅读人数中浅注册用户人数",
          key: "shallowUserCount",
          minWidth: 150,
          sortable: true,
          align: "center",
        },
        {
          title: "浅注册用户人数占比品牌故事人数",
          key: "shallowUserProportion",
          minWidth: 120,
          align: "center",
          formatter: function (row) {
            return row.shallowUserProportion
              ? row.shallowUserProportion + "%"
              : "0";
          },
        },
      ];
      return arr;
    },
    column5() {
      let arr = [
        {
          title: "官方发布内容标题",
          key: "title",
          minWidth: 250,
          align: "center",
        },
        {
          title: "官方发布内容阅读次数",
          key: "clickCount",
          width: 300,
          sortable: true,
          align: "center",
        },
        {
          title: "官方发布内容阅读人数",
          key: "readCount",
          width: 300,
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
      this.getDatas("data1", "getDataProducts"); // 产品相关数据报表
      // this.getDatas("data2", "getDataActivity"); // 活动相关数据报表
      // this.getDatas("data3", "getDataRecord"); // 投稿相关数据报表
      // this.getDatas("data4", "getDataBrandStory"); // 品牌故事相关数据报表
      // this.getDatas("data5", "getDataOfficial"); // 官方发布相关数据报表
    },
    tabsChange() {
      this.total = 0;
      this.pageOpitons.currpage = 1;
      this.pageOpitons.pagesize = 10;
      this.toggleData();
    },
    getData(val) {
      if (val) {
        this.pageOpitons = val;
        this.toggleData();
      }
    },
    getDatas(val1, val2) {
      this.$store.commit("user/SET_MINITABLELOADING", true);
      subapi._w.dataManage[val2](this.pageOpitons).then((res) => {
        if (res.err === 0) {
          this.$store.commit("user/SET_MINITABLELOADING", false);
          this[val1] = res.data.list;
          this.total = res.data.total;
        }
      });
    },
    getDataOfficial() {
      this.$store.commit("user/SET_MINITABLELOADING", true);
      subapi._w.dataManage.getDataOfficial(this.pageOpitons).then((res) => {
        if (res.err === 0) {
          this.$store.commit("user/SET_MINITABLELOADING", false);
          this.data5 = res.data.list;
        }
      });
    },
    toggleData() {
      switch (this.currentTab) {
        case "0":
          this.getDatas("data1", "getDataProducts");
          break;
        case "1":
          this.getDatas("data2", "getDataActivity");
          break;
        case "2":
          this.getDatas("data3", "getDataRecord");
          break;
        case "3":
          this.getDatas("data4", "getDataBrandStory");
          break;
        case "4":
          this.getDataOfficial();
          break;
        default:
          break;
      }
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
  .btnBox {
    margin-bottom: 15px;
    text-align: right;
  }
}
</style>
