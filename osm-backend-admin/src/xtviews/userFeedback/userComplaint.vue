/**
  评论举报
 */
<template>
  <div class="userTitle_main">
    <div class="title">评论举报</div>
    <xt-table-page
      class="xt_table_page"
      :columns="columns"
      :data="datas"
      :total="total"
      tableTitle="评论举报列表"
      :route-data="routeData"
      :buttons-in-row="false"
      :showPageSize="false"
      @on-change="getData"
    >
      <!-- <template slot="tableHeaderRight">
        <el-button size="mini" type="primary" @click="addTitle"
          >新增头衔</el-button
        >
      </template> -->
    </xt-table-page>
    <!-- 详情 -->
    <AddTitle
      ref="addTitleRef"
      :drawDialogOptions="drawDialogOptions"
      :isShowFooter="isShowFooter"
      @on-success="getDatas"
    />
  </div>
</template>

<script>
import subapi from "@/api/subapi";
import XtTablePage from "_c/XtTablePage/index";
import AddTitle from "@/xtcomponents/DrawDialog";
import { ReportType } from "@/utils/formatterConfig";
export default {
  components: { XtTablePage, AddTitle },
  data() {
    return {
      total: 0,
      datas: [],
      routeData: { name: "userFeedback_userComplaint" },
      vars: {},
      loading: false, //按钮loading
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
      isShowFooter: false,
    };
  },
  computed: {
    columns() {
      let arr = [
        {
          title: "举报人openid",
          key: "informantOpenid",
          minWidth: 250,
          align: "center",
          searchable: false,
        },
        {
          title: "举报人昵称",
          key: "informantNickName",
          width: 200,
          align: "center",
          searchable: false,
        },
        {
          title: "评论人openid",
          key: "replyOpenid",
          minWidth: 250,
          align: "center",
          searchable: false,
        },
        {
          title: "评论人昵称",
          key: "replyNickName",
          width: 200,
          align: "center",
          searchable: false,
          formatter: function (row) {
            return row.replyNickName ? row.replyNickName : "未知";
          },
        },
        {
          title: "举报类型",
          key: "type",
          align: "center",
          width: 150,
          formatter: function (row) {
            return ReportType[row.type];
          },
        },
        {
          title: "举报内容",
          key: "reportContent",
          minWidth: 180,
          align: "center",
          showOverflowTooltip: true,
          searchable: false,
        },
        {
          title: "操作",
          key: "handleBtn",
          width: 150,
          align: "center",
          render: (h, params) => {
            let btns = [];
            let btn1 = h(
              "el-button",
              {
                props: { size: "mini", type: "text" },
                on: {
                  click: () => {
                    this.isShowFooter = true;
                    this.$refs.addTitleRef.openDialog({ id: params.row.id });
                  },
                },
              },
              "详情"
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
                    this.delReplyReport(params.row.id);
                  },
                },
              },
              "删除"
            );
            btns = [btn1, btn2];
            return h("div", btns);
          },
        },
      ];
      return arr;
    },
    // 弹窗表单配置
    drawDialogOptions() {
      let obj = {
        width: "30%",
        title: "举报详情",
        direction: "rtl",
        modal: true, //是否需要遮罩层
        labelPosition: "top",
        fieldList: [
          {
            title: "举报人",
            fieldType: "input",
            key: "informantOpenid",
            defaults: "",
          },
          {
            title: "评论人",
            fieldType: "input",
            key: "replyOpenid",
            defaults: "",
          },
          {
            title: "举报类型",
            fieldType: "select",
            key: "type",
            defaults: "",
            selectOptions: {
              list: [
                {
                  label: "违法违禁",
                  value: "1",
                },
                {
                  label: "色情低俗",
                  value: "2",
                },
                {
                  label: "人身攻击",
                  value: "3",
                },
                {
                  label: "有害信息",
                  value: "4",
                },
                {
                  label: "其他",
                  value: "5",
                },
              ],
              multiple: false,
            },
          },
          {
            title: "举报内容",
            fieldType: "textarea",
            key: "reportContent",
            defaults: "",
          },
        ],
        // fieldRules: {},
        menuApi: "userFeedback",
        detailFun: "getReplyReportDetails", //举报详情接口
      };
      return obj;
    },
  },
  created() {},
  methods: {
    //分页获取评论举报列表
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);
      subapi._w.userFeedback
        .getReplyReportPageList(this.pageOpitons)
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
    //删除用户头衔
    delReplyReport(id) {
      this.$confirm("是否删除该举报?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          subapi._w.userFeedback.delReplyReport({ id }).then((res) => {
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
  },
};
</script>
<style lang="scss" scoped>
.userTitle_main {
  padding: 0 14px;
}
</style>
