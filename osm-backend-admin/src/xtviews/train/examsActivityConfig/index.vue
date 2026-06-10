/**
 * 考试活动配置
 */
<template>
  <div class="userTag_main" v-if="isAdd && isDetail && isEdit">
    <div class="title">考试活动管理</div>
    <xt-table-page class="xt_table_page" :columns="columns" :data="datas" :total="total" tableTitle="考试活动列表"
      :route-data="routeData" :buttons-in-row="false" :showPageSize="false" @on-change="getData"
      >
      <template slot="tableHeaderRight">
        <el-button size="mini" type="primary" icon="el-icon-circle-plus" @click="AddClockIns">新增考试活动</el-button>
      </template>
    </xt-table-page>
  </div>

  <AddExamsActivity :actParams="actParams" @closeForm="isAdd = true" v-else-if="!isAdd" />
  <DetailClockIn :actParams="actParams" @closeForm="isDetail = true" v-else-if="!isDetail" />
  <EditEditClockIn :actParams="actParams" @closeForm="isEdit = true" v-else-if="!isEdit" />
</template>

<script>
var moment = require("moment");
import subapi from "@/api/subapi";
import XtTablePage from "_c/XtTablePage/index";
import { formatDateTime } from "@/utils/utils.js";
import AddExamsActivity from "./addExamsActivity.vue";
import DetailClockIn from "./detailClockIn.vue";
import EditEditClockIn from "./editEditClockIn.vue";
import { ActivityType, ActivityStatus } from "@/utils/formatterConfig";
export default {
  components: { XtTablePage, AddExamsActivity, DetailClockIn, EditEditClockIn },
  data() {
    return {
      total: 0,
      id: "",
      datas: [],
      loadingUrlShort: false,
      autoReplyList: {},
      isShowFooter: false,
      routeData: { name: "train_examsActivityConfig_index" },
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
      dialogTitle: "",
      loading: false,
      isAdd: true,
      actParams: {
        id: "",
      },
      isDetail: true,
      isEdit: true,
      selectedList: [],
    };

  },
  computed: {
    columns() {
      let arr = [
        {
          title: "活动标题",
          key: "title",
          align: "center",
          minWidth: 300,
          link: true,
          searchable: true,
          eventHandler: (e) => {
            this.isDetail = false;
            this.actParams = {
              id: e.id,
            };
            
          },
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
                props: {
                  size: "mini",
                  type: "success",
                  icon: "el-icon-position",
                  plain: true,
                  round: true,
                },
                on: {
                  click: () => {
                    let str = `/saleAct/pages/blindBox/index/index?id=${params.row.id}`;
                    this.copyUsername(str);
                  },
                },
              },
              "页面链接"
            );
            let btn1 = h(
              "el-button",
              {
                props: {
                  size: "mini",
                  type: "primary",
                  icon: "el-icon-edit",
                  plain: true,
                  round: true,
                },
                on: {
                  click: () => {
                    this.editClockIn(params.row.id);
            
                  },
                },
              },
              "编辑"
            );

            let btn3 = h(
              "el-button",
              {
                props: {
                  size: "mini",
                  type: "info",
                  icon: "el-icon-date",
                  plain: true,
                  round: true,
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
              "考试记录"
            );
            let btn4 = h(
              "el-button",
              {
                props: {
                  size: "mini",
                  type: "warning",
                  icon: "el-icon-download",
                  plain: true,
                  round: true,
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
                      .catch(() => { });
                  },
                },
              },
              "考试记录导出"
            );
            let btn5 = h(
              "el-button",
              {
                props: {
                  size: "mini",
                  type: "success",
                  icon: "el-icon-link",
                  plain: true,
                  round: true,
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
              "对外短链"
            );
            btns = [btn0, btn1, btn3, btn4, btn5];
            return h("div", btns);
          },
        },
      ];
      return arr;
    },
  },
  created() {

  },
  methods: {
    //分页获取考试活动列表
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);
      subapi._w.activityManage.getActivityPageList(this.pageOpitons).then((res) => {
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
        this.pageOpitons.type = 11;
        this.getDatas();
      }
    },
    selectChange(val) {
      let arr = [];
      if (val.length > 0) {
        val.forEach((ele) => {

          arr.push(ele.id);
        });
      }
      this.selectedList = arr;

    },
    //删除考试活动
    deleteMultimedia(id) {
      this.$confirm("是否删除该考试活动, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          subapi._w.trainManage.deleteCourseClassification({ id }).then((res) => {
            if (res.err === 0) {
              this.$message.success(res.msg);
              this.getDatas();
            } else {
              this.$message.error(res.msg);
            }
          });
        })
        .catch(() => { });
    },
    batchDel() {
      if (this.selectedList.length > 0) {
        let obj = {
          idList: this.selectedList,
        };
        this.$confirm("确定删除选中的考试活动?", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        }).then(() => {
          subapi._w.trainManage.deleteBatchCourseClassification(obj).then((res) => {
            if (res.err === 0) {
              this.getDatas();
              this.$message.success(res.msg);
            } else {
              this.$message.error(res.msg);
            }
          });
        });
      } else {
        this.$message({
          message: "请至少选择一个要需要删除的考试活动",
          type: "warning",
        });
      }
    },

    //新增考试活动
    AddClockIns() {
      this.isAdd = false;
      this.actParams = {
        id: "s",
      };
    },
    editClockIn(id) {
      this.isEdit = false;
      this.actParams = {
        id: id,
      };
    },
    closeForm(ref) {
      this.$refs[ref].resetFields();
    },
    formatDateTime,
  },
};
</script>
<style lang="scss" scoped>
.userTag_main {
  padding: 0 14px;
}
</style>
