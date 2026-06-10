<template>
  <div class="roleManage_main">
    <el-tabs v-model="activeName" type="border-card" @tab-click="handleClick">
      <el-tab-pane name="1" label="二级分销管理"> </el-tab-pane>
      <el-tab-pane name="2" label="二级分销banner"> </el-tab-pane>
      <el-tab-pane name="3" label="二级分销综合奖励">
        <xt-table-page
          class="xt_table_page"
          :columns="columns"
          :data="datas"
          :total="total"
          tableTitle="二级分销综合奖励列表"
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
              @click="addConfig"
              >新增奖励</el-button
            >
          </template>
        </xt-table-page>
      </el-tab-pane>
    </el-tabs>
    <!-- 新增/编辑 -->
    <AddGoods :title="dialogTitle" ref="addGoodsRef" @on-success="getDatas" />
  </div>
</template>

<script>
var moment = require("moment");
import AddGoods from "./addGoods.vue";
import subapi from "@/api/subapi";
import XtTablePage from "_c/XtTablePage/index";
// import TaskBannerCenter from "./taskBannerCenter.vue"
import { copyUsername, formatDateTime, exportData,openPage } from "@/utils/utils.js";
export default {
  components: { XtTablePage,AddGoods },
  data() {
    return {
      activeName: "3",
      datas: [],
      total: 0,
      title: "",
      dialogTitle: "",
      isShowFooter: false,
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
      routeData: { name: "distribution_comprehensiveReward_index" },
    };
  },
  computed: {
    columns() {
      let arr = [
        // {
        //   title: "商品类型",
        //   key: "goodsType",
        //   align: "center",
        //   width: 200,
        //   searchable:true,
        //   selectlist: [
        //     { name: "珍珠币", value: "1" },
        //     { name: "实物奖励", value: "2" },
        //     { name: "珍珠币+实物", value: "3" },
        //   ],
        //   formatter: function (row) {
        //     if (row.goodsType == 1) {
        //       return "珍珠币";
        //     } else if (row.goodsType == 2) {
        //       return "实物奖励";
        //     } else {
        //       return "珍珠币+实物";
        //     }
        //   },
        // },
        {
          title: "开始时间",
          key: "startTime",
          minWidth: 200,
          sortable: true,
          align: "center",
          searchable: false,
          formatter: function (row) {
            return formatDateTime(row.startTime);
          },
        },
        {
          title: "结束时间",
          key: "endTime",
          minWidth: 200,
          sortable: true,
          align: "center",
          searchable: false,
          formatter: function (row) {
            return formatDateTime(row.endTime);
          },
        },
        {
          title: "月度裂变人数",
          key: "fissionCount",
          align: "center",
          minWidth: 150,
        },
        {
          title: "状态",
          key: "status",
          align: "center",
          width: 200,
          formatter: function (row) {
            return `<span style="color:${
              row.status == 1 ? "#59C23A" : "#F56C6C"
            }">${row.status == 1 ? "上线" : "下线"}</span>`;
          },
        },
        {
          title: "操作",
          key: "handleBtn",
          minWidth: 270,
          align: "center",
          render: (h, params) => {
            let btns = [];
            let btn0 = h(
              "el-button",
              {
                props: { size: "small", type: "text" },
                on: {
                  click: () => {
                    this.dialogTitle = "编辑";
                    this.$refs.addGoodsRef.openDialog({ id: params.row.id });
                  },
                },
              },
              "编辑"
            );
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
                      params.row.status == 1
                        ? "确定下线该奖励?"
                        : "确定上线该奖励?",
                      "提示",
                      {
                        confirmButtonText: "确定",
                        cancelButtonText: "取消",
                        type: "warning",
                      }
                    )
                      .then(() => {
                        let obj = {
                          id: params.row.id,
                          status: params.row.status == 1 ? 2 : 1,
                        };
                        this.setOnlineOrOffline(obj);
                      })
                      .catch(() => {});
                  },
                },
              },
              params.row.status == 1 ? "下线" : "上线"
            );
            let btn2 = h(
              "el-button",
              {
                props: { size: "small", type: "text" },
                on: {
                  click: () => {
                    this.delDistributionGoods(params.row.id);
                  },
                },
              },
              "删除"
            );
            let btn3 = h(
              "el-button",
              {
                props: { size: "small", type: "text" },
                on: {
                  click: () => {
                    const vm = this;
                    openPage(vm, "distribution_comprehensiveReward_rewardRecord", {
                      id: params.row.id
                    });
                  },
                },
              },
              "完成裂变记录"
            );
            let btn4 = h(
              "el-button",
              {
                props: { size: "small", type: "text" },
                on: {
                  click: () => {
                    let obj = {
                      activityId: params.row.id,
                    };
                    this.exportData(
                      this,
                      "distributionManage",
                      "exportDistributionAwarded",
                      obj,
                      "裂变记录"
                    );
                  },
                },
              },
              "裂变记录导出"
            );
            btns = [btn0,btn1, btn2, btn3, btn4];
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
      if (parseInt(this.activeName) == 2) {
        this.$router.push({ name: "distribution_distributionBanner_index" });
      }
    },
    //分页获取列表
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);
      subapi._w.distributionManage
        .getPageListByThree(this.pageOpitons)
        .then((res) => {
          if (res.err === 0) {
            this.$store.commit("user/SET_TABLELOADING", false);
            this.datas = res.data.list;
            this.total = res.data.total;
          }
        });
    },
    getData(val) {
      if (val) {
        this.pageOpitons = val;
        this.getDatas();
      }
    },
    addConfig() {
      this.dialogTitle = "新增";
      this.$refs.addGoodsRef.openDialog();
    },
    //上下线活动
    setOnlineOrOffline(obj) {
      subapi._w.distributionManage.setOnlineOrOffline(obj).then((res) => {
        if (res.err === 0) {
          this.$message.success(res.msg);
          this.getDatas();
        } else {
          this.$message.error(res.msg);
        }
      });
    },
    delDistributionGoods(id) {
      this.$confirm("此操作将永久删除该奖励, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          subapi._w.distributionManage
            .delDistributionGoods({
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
    // 新增活动
    addAct() {
      this.title = "新增";
      this.isShowFooter = false;
      this.$refs.addTaskBannerCenterRef.openDialog();
    },
    copyUsername,
    formatDateTime,
    exportData,
  },
};
</script>
<style lang="scss" scoped>
.roleManage_main {
  padding: 14px 14px 0;
}
</style>
