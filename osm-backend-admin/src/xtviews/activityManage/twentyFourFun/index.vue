/**
  游戏清单管理
 */
<template>
  <div class="roleManage_main" v-if="isAdd">
    <el-tabs v-model="activeName" type="border-card" @tab-click="handleClick">
      <el-tab-pane name="1" label="游戏清单管理">
        <xt-table-page
          class="xt_table_page"
          :columns="columns"
          :data="datas"
          :total="total"
          tableTitle="游戏清单管理列表"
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
              @click="copyUsername('/pages/games/index')"
              >复制游戏中心链接</el-button
            >
            <el-button
              style="margin-left: 16px"
              type="primary"
              size="mini"
              @click="addAct"
              >新增游戏清单管理</el-button
            >
          </template>
        </xt-table-page>
      </el-tab-pane>
      <el-tab-pane name="2" label="游戏中⼼banner管理"> </el-tab-pane>
      <el-tab-pane name="3" label="游戏分享图管理"> </el-tab-pane>
    </el-tabs>
    <!-- 新增/编辑 -->
    <TwentyFourAct
      ref="addTwentyFourRef"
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
import TwentyFourAct from "./twentyFourAct.vue";
import { copyUsername } from "@/utils/utils.js";
import { ActivityStatus } from "@/utils/formatterConfig";
export default {
  components: { XtTablePage, TwentyFourAct },
  data() {
    return {
      activeName: "1",
      isAdd: true,
      datas: [],
      total: 0,
      title: "",
      isShowFooter: false,
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
      routeData: { name: "activityManage_twentyFourFun_index" },
    };
  },
  computed: {
    columns() {
      let arr = [
        {
          title: "游戏标题",
          key: "gameTitle",
          align: "center",
          minWidth: 180,
        },
        {
          title: "游戏副标题",
          key: "subtitle",
          align: "center",
          minWidth: 180,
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
          title: "游戏类型",
          key: "type",
          width: 120,
          align: "center",
          searchable: false,
          formatter: function (row) {
            return "24好玩";
          },
        },
        {
          title: "游戏上线状态",
          key: "status",
          width: 110,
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
          width: 170,
          sortable: true,
          align: "center",
          searchtype: "daterange",
          formatter: function (row) {
            return row.startTime
              ? moment(row.startTime).format("YYYY-MM-DD HH:mm:ss")
              : "暂无";
          },
        },
        {
          title: "结束时间",
          key: "endTime",
          width: 170,
          sortable: true,
          align: "center",
          searchtype: "daterange",
          formatter: function (row) {
            return row.endTime
              ? moment(row.endTime).format("YYYY-MM-DD HH:mm:ss")
              : "暂无";
          },
        },
        {
          title: "是否上线",
          key: "gameStatus",
          width: 100,
          align: "center",
          searchtype: "daterange",
          formatter: function (row) {
            return row.gameStatus == 1 ? "是" : "否";
          },
        },
        {
          title: "更新时间",
          key: "updateAt",
          width: 170,
          sortable: true,
          align: "center",
          searchtype: "daterange",
          formatter: function (row) {
            return row.updateAt
              ? moment(row.updateAt).format("YYYY-MM-DD HH:mm:ss")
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
            let btn0 = h(
              "el-button",
              {
                props: { size: "mini", type: "text" },
                on: {
                  click: () => {
                    let str = params.row.gameUrl;
                    if (str) {
                      this.copyUsername(str);
                    } else {
                      this.$message.error("暂无24好玩链接");
                    }
                  },
                },
              },
              "复制链接"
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
                      `确定${
                        params.row.gameStatus == "1" ? "下线" : "上线"
                      }该游戏?`,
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
                        gameStatus: params.row.gameStatus == 1 ? 2 : 1,
                      };
                      this.setGameStatus(obj);
                    });
                  },
                },
              },
              params.row.gameStatus == 1 ? "下线" : "上线"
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
                    this.$refs.addTwentyFourRef.openDialog({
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
            btns = [btn0, btn1, btn2, btn3];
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
      if (parseInt(this.activeName) == 2) {
        this.$router.push({ name: "activityManage_twentyFourFun_center" });
      }
      if (parseInt(this.activeName) == 3) {
        this.$router.push({ name: "activityManage_twentyFourFun_shareImg" });
      }
    },
    //分页获取列表
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);
      subapi._w.activityManage
        .getTwentyFourFunPageList(this.pageOpitons)
        .then((res) => {
          if (res.err === 0) {
            this.$store.commit("user/SET_TABLELOADING", false);
            this.datas = res.data.list;
            this.total = res.data.total;
          }
        });
    },
    //删除活动
    delActivity(id) {
      this.$confirm("此操作将永久删除该游戏, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      }).then(() => {
        subapi._w.activityManage
          .delTwentyFourFun({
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
      });
    },
    getData(val) {
      if (val) {
        this.pageOpitons = val;
        this.pageOpitons.type = 8;
        this.getDatas();
      }
    },
    //上下线活动
    setGameStatus(obj) {
      subapi._w.activityManage.setGameStatus(obj).then((res) => {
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
      this.$refs.addTwentyFourRef.openDialog();
    },
    copyUsername,
  },
};
</script>
<style lang="scss" scoped>
.roleManage_main {
  padding: 20px 14px 0;
}
</style>
