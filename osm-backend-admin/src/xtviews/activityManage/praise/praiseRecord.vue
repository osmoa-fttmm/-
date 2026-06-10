/**
  集赞记录
 */
<template>
  <div class="roleManage_main">
    <div class="title">集赞记录列表</div>
    <el-card class="cardbox cardbox2">
      <div style="margin: 20px auto 15px; text-align: right">
        <el-button type="primary" size="mini" @click="onExport"
          >集赞记录导出</el-button
        >
      </div>
      <xt-table
        :columns="column"
        :total="total"
        :data="datas"
        :isShowPagination="true"
        @on-change="getData"
      >
      </xt-table>
    </el-card>
  </div>
</template>

<script>
import subapi from "@/api/subapi";
import XtTable from "_c/XtTable/index";
import { formatDateTime, exportData } from "@/utils/utils.js";
export default {
  components: { XtTable },
  data() {
    return {
      total: 0,
      datas: [],
      routeData: { name: "activityManage_praise_praiseRecord" },
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
        activityId: "",
      },
    };
  },
  computed: {
    column() {
      let arr = [
        {
          title: "分享人",
          key: "shareName",
          align: "center",
          width: 200,
        },
        {
          title: "分享人openid",
          key: "sharer",
          align: "center",
          minWidth: 150,
        },
        {
          title: "集赞人",
          key: "pleaseName",
          align: "center",
          width: 200,
        },
        {
          title: "集赞人openid",
          key: "please",
          align: "center",
          minWidth: 150,
        },
        {
          title: "集赞时间",
          key: "createAt",
          width: 170,
          align: "center",
          formatter: function (row) {
            return formatDateTime(row.createAt);
          },
        },
      ];
      return arr;
    },
  },
  created() {
    this.init();
  },
  methods: {
    init() {
      this.pageOpitons.activityId = this.$route.params.id;
      if (this.pageOpitons.activityId !== "s") {
        this.getDatas();
      }
    },
    //分页获取奖品列表
    getDatas() {
      this.$store.commit("user/SET_MINITABLELOADING", true);
      subapi._w.activityManage
        .getPraiseRecordPageList(this.pageOpitons)
        .then((res) => {
          if (res.err === 0) {
            this.$store.commit("user/SET_MINITABLELOADING", false);
            this.datas = res.data.list;
            this.total = res.data.total;
          }
        });
    },
    getData(val) {
      if (val) {
        Object.assign(this.pageOpitons, val);
        this.getDatas();
      }
    },
    changeType() {
      this.pageOpitons.currpage = 1;
      this.pageOpitons.pagesize = 10;
      this.getDatas();
    },
    onExport() {
      let obj = {
        activityId: this.pageOpitons.activityId,
      };
      this.exportData(
        this,
        "activityManage",
        "exportPraiseRecord",
        obj,
        "集赞记录"
      );
    },
    exportData,
  },
};
</script>
<style lang="scss" scoped>
.roleManage_main {
  padding: 0 14px;
}
</style>
