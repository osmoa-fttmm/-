<template>
  <div class="roleManage_main">
    <el-tabs v-model="activeName" type="border-card" @tab-click="handleClick">
      <el-tab-pane name="1" label="二级分销管理"> </el-tab-pane>
      <el-tab-pane name="2" label="二级分销banner">
        <xt-table-page
          class="xt_table_page"
          :columns="columns"
          :data="datas"
          :total="total"
          tableTitle="二级分销banner列表"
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
              >新增二级分销banner</el-button
            >
          </template>
        </xt-table-page>
      </el-tab-pane>
      <el-tab-pane name="3" label="二级分销综合奖励"></el-tab-pane>
    </el-tabs>

    <!-- 新增/编辑 -->
    <TaskBannerCenter
      ref="addTaskBannerCenterRef"
      :title="title"
      :isShowFooter="isShowFooter"
      @on-success="getDatas"
    />
  </div>
</template>

<script>
var moment = require("moment");
import subapi from "@/api/subapi";
import XtTablePage from "_c/XtTablePage/index";
import TaskBannerCenter from "./taskBannerCenter.vue";
import { copyUsername } from "@/utils/utils.js";
export default {
  components: { XtTablePage, TaskBannerCenter },
  data() {
    return {
      activeName: "2",
      datas: [],
      total: 0,
      title: "",
      isShowFooter: false,
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
      routeData: { name: "distribution_distributionBanner_index" },
    };
  },
  computed: {
    columns() {
      let arr = [
        {
          title: "banner名称",
          key: "title",
          align: "center",
          minWidth: 200,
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
          title: "banner状态",
          key: "status",
          width: 130,
          align: "center",
          searchtype: "daterange",
          formatter: function (row) {
            return `<span style="color:${
              row.status == 1 ? "#59C23A" : "#F56C6C"
            }">${row.status == 1 ? "上线" : "下线"}</span>`;
          },
        },
        {
          title: "banner排序",
          key: "sort",
          align: "center",
          width: 180,
        },
        {
          title: "创建时间",
          key: "createAt",
          width: 180,
          sortable: true,
          align: "center",
          searchtype: "daterange",
          formatter: function (row) {
            return row.createAt
              ? moment(row.createAt).format("YYYY-MM-DD HH:mm:ss")
              : "暂无";
          },
        },
        {
          title: "banner封面图",
          key: "picture",
          minWidth: 220,
          align: "center",
          formatter: function (row) {
            return row.picture
              ? `<img height='80px' style="display: inline-block;" src="${row.picture}" />`
              : "暂无";
          },
        },
        {
          title: "操作",
          key: "handleBtn",
          width: 180,
          align: "center",
          render: (h, params) => {
            let btns = [];
            let btn1 = h(
              "el-button",
              {
                props: {
                  size: "small",
                  type: "text",
                },
                on: {
                  click: () => {
                    this.$confirm(
                      `确定${
                        params.row.status == "1" ? "下线" : "上线"
                      }该banner?`,
                      "提示",
                      {
                        confirmButtonText: "确定",
                        cancelButtonText: "取消",
                        type: "warning",
                        center: true,
                      }
                    ).then(() => {
                      let obj = {
                        id: params.row.id,
                        status: params.row.status == 1 ? 2 : 1,
                      };
                      this.setGameStatus(obj);
                    });
                  },
                },
              },
              params.row.status == 1 ? "下线" : "上线"
            );
            let btn2 = h(
              "el-button",
              {
                props: {
                  size: "mini",
                  type: "text",
                },
                on: {
                  click: () => {
                    this.title = "编辑";
                    this.isShowFooter = true;
                    this.$refs.addTaskBannerCenterRef.openDialog({
                      id: params.row.id,
                    });
                  },
                },
              },
              "编辑"
            );
            let btn3 = h(
              "el-button",
              {
                props: { size: "mini", type: "text" },
                on: {
                  click: () => {
                    this.delActivity(params.row.id);
                  },
                },
              },
              "删除"
            );
            btns = [btn1, btn2, btn3];
            return h("div", btns);
          },
        },
      ];
      return arr;
    },
  },
  created() {},
  methods: {
    handleClick() {
      if (parseInt(this.activeName) == 1) {
        this.$router.push({ name: "distribution_distributionManage_index" });
      }
      if (parseInt(this.activeName) == 3) {
        this.$router.push({ name: "distribution_comprehensiveReward_index" });
      }
    },
    //分页获取列表
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);
      subapi._w.activityManage
        .getGameCarouselList(this.pageOpitons)
        .then((res) => {
          if (res.err === 0) {
            this.$store.commit("user/SET_TABLELOADING", false);
            this.datas = res.data.list;
            this.total = res.data.total;
          }
        });
    },
    delActivity(id) {
      this.$confirm("此操作将永久删除该banner, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          subapi._w.activityManage
            .delOrUpGameCarousel({
              id,
            })
            .then((res) => {
              if (res.err === 0) {
                this.$message.success(res.msg);
                this.getDatas();
              } else {
                this.$message.error(res.msg);
              }
            });
        })
        .catch(() => {});
    },
    getData(val) {
      if (val) {
        this.pageOpitons = val;
        this.pageOpitons.type = 4;
        this.getDatas();
      }
    },
    setGameStatus(obj) {
      subapi._w.activityManage.setGameStatusCarousel(obj).then((res) => {
        if (res.err === 0) {
          this.$message.success(res.msg);
          this.getDatas();
        } else {
          this.$message.error(res.msg);
        }
      });
    },
    // 新增活动
    addAct() {
      this.title = "新增";
      this.isShowFooter = false;
      this.$refs.addTaskBannerCenterRef.openDialog();
    },
    copyUsername,
  },
};
</script>
<style lang="scss" scoped>
.roleManage_main {
  padding: 14px 14px 0;
}
</style>
