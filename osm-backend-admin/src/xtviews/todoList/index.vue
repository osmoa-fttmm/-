/**
  待办事项
 */
<template>
  <div class="todoList_main">
    <div class="title">待办事项</div>
    <xt-table-page
      class="xt_table_page"
      :columns="columns"
      :data="datas"
      :total="total"
      tableTitle="用户投稿列表"
      :route-data="routeData"
      :buttons-in-row="false"
      :showPageSize="false"
      @on-change="getData"
      @selectChange="selectChange"
    >
      <template slot="tableHeaderRight">
        <el-button size="mini" type="primary" @click="batchReview"
          >批量审核</el-button
        >
      </template>
    </xt-table-page>
    <ContributeDialog ref="conDialog" />
    <!-- 审核弹窗 -->
    <el-dialog
      title="请选择审核结果"
      :visible.sync="reviewDialog"
      width="424px"
      custom-class="reviewDialog"
      @close="closeDialog"
    >
      <div style="text-align: center">
        <el-radio v-model="manuscriptStatus" label="1">审核通过</el-radio>
        <el-radio v-model="manuscriptStatus" label="2">审核不通过</el-radio>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button size="mini" @click="reviewDialog = false">取 消</el-button>
        <el-button size="mini" type="primary" @click="saveReview"
          >确 定</el-button
        >
      </span>
    </el-dialog>
    <!-- 头衔弹窗 -->
    <XtTitleTag ref="titleTagRef" @updataTable="getDatas" />
  </div>
</template>

<script>
import subapi from "@/api/subapi";
import XtTablePage from "_c/XtTablePage/index";
//设置头衔
import XtTitleTag from "_c/SetTitleTag/index";
import ContributeDialog from "./contributeDetail";
import { IssueStatus, VideoStatus } from "@/utils/formatterConfig";
import { formatDateTime } from "@/utils/utils.js";
export default {
  name: "todoList",
  components: { XtTablePage, ContributeDialog, XtTitleTag },
  data() {
    return {
      total: 0,
      id: "",
      datas: [],
      routeData: { name: "todoList" },
      contributeDetailDialog: false, //投稿详情弹窗
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
      reviewDialog: false, //审核弹窗
      manuscriptStatus: "",
      selectedList: [],
      userId: "",
    };
  },
  computed: {
    columns() {
      let arr = [
        { title: "", key: "selection", align: "center" },
        {
          title: "稿件标题",
          key: "title",
          align: "center",
          searchable: true,
          minWidth: 200,
          link: true,
          eventHandler: (e) => {
            // this.id = e.id;
            this.$refs.conDialog.openDialog(e.id);
          },
        },
        {
          title: "状态",
          key: "manuscriptStatus",
          align: "center",
          width: 150,
          searchable: false,
          formatter: function (row) {
            return IssueStatus[row.manuscriptStatus];
          },
        },
        {
          title: "是否带视频",
          key: "hasVideo",
          width: 120,
          align: "center",
          searchable: false,
          formatter: function (row) {
            return VideoStatus[row.hasVideo];
          },
        },
        {
          title: "投稿时间",
          key: "createAt",
          width: 160,
          sortable: true,
          align: "center",
          searchable: true,
          searchtype: "daterange",
          formatter: function (row) {
            return formatDateTime(row.createAt);
          },
        },
        {
          title: "投稿头衔",
          key: "titleTag",
          width: 120,
          align: "center",
          formatter: function (row) {
            return row.titleTag ? row.titleTag.name : "暂无";
          },
        },
        {
          title: "操作",
          key: "handleBtn",
          minWidth: 130,
          align: "center",
          render: (h, params) => {
            let btns = [];
            let btn1 = h(
              "el-button",
              {
                props: {
                  size: "mini",
                  type: "text",
                  disabled: params.row.manuscriptStatus === 1 ? true : false,
                },
                on: {
                  click: () => {
                    this.singleReview(params.row.id, params.row.userId);
                  },
                },
              },
              "审核"
            );
            let btn2 = h(
              "el-button",
              {
                props: { size: "mini", type: "text" },
                on: {
                  click: () => {
                    this.$confirm("是否封禁用户?", "提示", {
                      confirmButtonText: "封禁",
                      cancelButtonText: "取消",
                      type: "error",
                      center: true,
                    })
                      .then(() => {
                        this.doEnabling(params.row.id);
                      })
                      .catch(() => {
                        this.$message({
                          type: "info",
                          message: "已取消",
                        });
                      });
                  },
                },
              },
              "封禁"
            );
            let btn3 = h(
              "el-button",
              {
                props: { size: "mini", type: "text" },
                on: {
                  click: () => {
                    this.$refs.titleTagRef.openDialog(params.row);
                  },
                },
              },
              "头衔"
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
    //分页获取投稿列表
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);
      this.pageOpitons.manuscriptStatus = 0; //待审核
      subapi._w.contents.getContributes(this.pageOpitons).then((res) => {
        if (res.err === 0) {
          this.$store.commit("user/SET_TABLELOADING", false);
          this.datas = res.data.list;
          this.total = res.data.total;
          this.$store.commit("SET_NUM", res.data.total);
        }
      });
    },
    getData(val) {
      if (val) {
        this.pageOpitons = val;
        this.getDatas();
      }
    },
    // 单个审核
    singleReview(id, userId) {
      this.id = id;
      this.userId = userId;
      this.reviewDialog = true;
    },
    // 提交审核结果
    saveReview() {
      let obj = {
        idList: this.id ? [this.id] : [...this.selectedList],
        manuscriptStatus: this.manuscriptStatus,
      };
      let msgObj = {
        recordIdList: this.id ? [this.id] : [...this.selectedList],
        type: this.manuscriptStatus == 1 ? 1 : 3,
      };
      if (this.manuscriptStatus) {
        if (this.manuscriptStatus == "1") {
          // 通过审核
          subapi._w.contents.setManuscriptPass(obj).then((res) => {
            if (res.err === 0) {
              this.getDatas();
              this.sendTemplateMessage(msgObj);
            } else {
              this.$message.error(res.msg);
            }
          });
        } else {
          // 未通过
          subapi._w.contents.setManuscriptRefuse(obj).then((res) => {
            if (res.err === 0) {
              this.getDatas();
              this.sendTemplateMessage(msgObj);
            } else {
              this.$message.error(res.msg);
            }
          });
        }
      } else {
        this.$message({
          message: "请选择任意一项审核结果",
          type: "warning",
        });
      }
      this.reviewDialog = false;
    },
    //批量审核
    batchReview() {
      if (this.selectedList.length > 0) {
        this.reviewDialog = true;
      } else {
        this.$message({
          message: "请至少选择一条待审核的投稿数据",
          type: "warning",
        });
      }
    },
    //发送订阅消息
    sendTemplateMessage(val) {
      subapi._w.contents.sendDYTemplateMessage(val).then((res) => {
        if (res.err === 0) {
        }
      });
    },
    selectChange(val) {
      let arr = [];
      if (val.length > 0) {
        val.forEach((ele) => {
          if (ele.manuscriptStatus != 1) {
            arr.push(ele.id);
          }
        });
      }
      this.selectedList = arr;
    },
    // 关闭审核弹窗
    closeDialog() {
      this.id = "";
      this.manuscriptStatus = "";
    },
  },
};
</script>
<style lang="scss" scoped>
.todoList_main {
  padding: 0 14px;
}
</style>
