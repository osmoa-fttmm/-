/**
  盲盒管理
 */
<template>
  <div class="roleManage_main" v-if="isAdd">
    <div class="title">盲盒管理</div>
    <xt-table-page
      class="xt_table_page"
      :columns="columns"
      :data="datas"
      :total="total"
      tableTitle="盲盒活动列表"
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
          >新增盲盒</el-button
        >
      </template>
    </xt-table-page>
  </div>
  <AddBlindBoxAct :actParams="actParams" @closeForm="isAdd = true" v-else />
</template>

<script>
var moment = require("moment");
import subapi from "@/api/subapi";
import XtTablePage from "_c/XtTablePage/index";
import AddBlindBoxAct from "./blindBoxAct.vue";
import { openPage, copyUsername } from "@/utils/utils.js";
import { ActivityType, ActivityStatus } from "@/utils/formatterConfig";
export default {
  components: { XtTablePage, AddBlindBoxAct },
  data() {
    return {
      isAdd: true,
      datas: [],
      total: 0,
      loadingUrlShort: false,
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
      routeData: { name: "activityManage_blindBox_index" },
      actParams: {
        id: "s",
      },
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
          minWidth: 300,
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
          width: 180,
          sortable: true,
          align: "center",
          searchtype: "daterange",
          formatter: function (row) {
            return moment(row.startTime).format("YYYY-MM-DD HH:mm:ss");
          },
        },
        {
          title: "结束时间",
          key: "endTime",
          width: 180,
          sortable: true,
          align: "center",
          searchtype: "daterange",
          formatter: function (row) {
            return moment(row.endTime).format("YYYY-MM-DD HH:mm:ss");
          },
        },
        {
          title: "操作",
          key: "handleBtn",
          minWidth: 300,
          align: "center",
          render: (h, params) => {
            let btns = [];
            let btn0 = h(
              "el-button",
              {
                props: { size: "mini", type: "text" },
                on: {
                  click: () => {
                    let str = `/saleAct/pages/blindBox/index/index?id=${params.row.id}`;
                    this.copyUsername(str);
                  },
                },
              },
              "复制链接"
            );
            let btn1 = h(
              "el-button",
              {
                props: {
                  size: "mini",
                  type: "text",
                },
                on: {
                  click: () => {
                    this.actParams.id = params.row.id;
                    this.isAdd = false;
                  },
                },
              },
              "编辑"
            );
            let btn2 = h(
              "el-button",
              {
                props: { size: "mini", type: "text" },
                on: {
                  click: () => {
                    this.delProductBase(params.row.id);
                  },
                },
              },
              "删除"
            );
            let btn3 = h(
              "el-button",
              {
                props: {
                  size: "small",
                  type: "text",
                },
                on: {
                  click: () => {
                    const vm = this;
                    openPage(vm, "activityManage_blindBox_blindRecord", {
                      id: params.row.id,
                    });
                  },
                },
              },
              "盲盒记录"
            );
            let btn4 = h(
              "el-button",
              {
                props: {
                  size: "mini",
                  type: "text",
                },
                on: {
                  click: () => {
                    this.$confirm("确定导出该记录?", "提示", {
                      confirmButtonText: "确定",
                      cancelButtonText: "取消",
                      type: "warning",
                    })
                      .then(() => {
                        this.exportRelationAwarded({
                          activityId: params.row.id,
                        });
                      })
                      .catch(() => {});
                  },
                },
              },
              "中奖人关系链路导出"
            );
            let btn5 = h(
              "el-button",
              {
                props: {
                  size: "small",
                  type: "text",
                },
                on: {
                  click: () => {
                    this.creatUrlShort({
                      pathValue: "/pages/home/index",
                      queryPath: "/saleAct/pages/blindBox/index/index",
                      param: params.row.id,
                    });
                  },
                },
              },
              "活动短链"
            );
            btns = [btn0, btn1, btn3, btn4, btn5];
            return h("div", btns);
          },
        },
      ];
      return arr;
    },
  },
  created() {},
  methods: {
    //分页获取列表
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);
      subapi._w.activityManage
        .getActivityPageList(this.pageOpitons)
        .then((res) => {
          if (res.err === 0) {
            this.$store.commit("user/SET_TABLELOADING", false);
            this.datas = res.data.list;
            this.total = res.data.total;
          }
        });
    },
    creatUrlShort(obj) {
      if (this.loadingUrlShort) return;
      this.loadingUrlShort = true;
      subapi._w.activityManage.bindingUrlLink(obj).then((res) => {
        if (res.err === 0) {
          this.copyUsername(res.data);
          this.loadingUrlShort = false;
        } else {
          this.$message.error(res.msg);
        }
      });
    },
    //删除活动
    delActivity(id) {
      this.$confirm("此操作将永久删除该活动, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          subapi._w.activityManage
            .delActivity({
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
        this.pageOpitons.type = 8;
        this.getDatas();
      }
    },
    // 新增活动
    addAct() {
      this.isAdd = false;
      this.actParams = {
        id: "s",
        type: 8,
      };
    },
    copyUsername,
    exportRelationAwarded(val) {
      subapi._w.activityManage.exportRelationAwarded(val).then((res) => {
        const link = document.createElement("a");
        let blob = new Blob([res], {
          type: "application/vnd.ms-excel",
        });
        link.style.display = "none";
        link.href = URL.createObjectURL(blob);
        link.download = `中奖人关系链路.xlsx`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      });
    },
  },
};
</script>
<style lang="scss" scoped>
.roleManage_main {
  padding: 0 14px;
}
</style>
