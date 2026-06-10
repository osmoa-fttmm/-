/**
 * 登录记录配置
 */
<template>
  <div class="userTag_main" v-if="isAdd && isDetail && isEdit && isCourseDetail ">
    <div class="title">登录记录管理</div>
    <xt-table-page class="xt_table_page" :columns="columns" :data="datas" :total="total" tableTitle="登录记录列表" :route-data="routeData" :buttons-in-row="false" :showPageSize="false" @on-change="getData"
      >
      <template slot="tableHeaderRight">
        <!-- <el-button size="mini" type="danger" icon="el-icon-delete-solid" @click="batchDel">批量删除</el-button>
        <el-button size="mini" type="primary" icon="el-icon-circle-plus" @click="AddNotices">新增登录记录</el-button> -->
      </template>
    </xt-table-page>
  </div>
</template>

<script>
import subapi from "@/api/subapi";
import XtTablePage from "_c/XtTablePage/index";
import { formatDateTime } from "@/utils/utils.js";
export default {
  components: {
    XtTablePage
  },
  data() {
    return {
      total: 0,
      id: "",
      datas: [],
      loadingUrlShort: false,
      autoReplyList: {},
      isShowFooter: false,
      routeData: { name: "activityManage_clamGame_registration_index" },
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
      dialogTitle: "",
      loading: false,
      isAdd: true,
      isCourseDetail: true,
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
        { title: "", key: "selection", align: "center" },
        {
          title: "openid",
          key: "openid",
          minWidth: 180,
          align: "center",
          searchable: true,
        },
        {
          title: "手机号",
          key: "phone",
          minWidth: 180,
          align: "center",
          searchable: true,
        },
        {
          title: "登录日期",
          key: "loginDate",
          minWidth: 180,
          align: "center",
          formatter: function (row) {
            return formatDateTime(row.loginDate);
          },
        },
        {
          title: "备注",
          key: "remark",
          minWidth: 180,
          align: "center",
          formatter: function (row) {
            return `<span>${row.remark ? row.remark : "-"}</span>`;
          },
        },
        // {
        //   title: "操作",
        //   key: "handleBtn",
        //   minWidth: 300,
        //   align: "center",
          
        //   render: (h, params) => {
        //     let btns = [];

        //     let btn2 = h(
        //       "el-button",
        //       {
        //         props: {
        //           size: "mini",
        //           type: "primary",
        //           icon: "el-icon-edit",
        //           plain: true,
        //           round: true,
        //         },
        //         on: {
        //           click: () => {
        //             this.editNotice(params.row.id);
        //           },
        //         },
        //       },
        //       "编辑登录记录"
        //     );
        //     let btn3 = h(
        //       "el-button",
        //       {
        //         props: {
        //           size: "mini",
        //           type: "danger",
        //           icon: "el-icon-delete",
        //           plain: true,
        //           round: true,
        //         },
        //         on: {
        //           click: () => {
        //             this.delQuestions(params.row.id);
        //           },
        //         },
        //       },
        //       "删除"
        //     );
        //     btns = [btn2, btn3];
        //     return h("div", btns);
        //   },
        // },
      ];
      return arr;
    },
  },
  created() {
    // this.getListTemplate();
  },
  methods: {
    //分页获取规格列表
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);
      subapi._w.clamGame.getRegistrationPageList(this.pageOpitons).then((res) => {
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
    selectChange(val) {
      let arr = [];
      if (val.length > 0) {
        val.forEach((ele) => {
          arr.push(ele.id);
        });
      }
      this.selectedList = arr;
      console.log(this.selectedList);
    },
    //删除登录记录
    delQuestions(id) {
      this.$confirm("是否删除该登录记录, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          subapi._w.clamGame.deleteNotice({ id }).then((res) => {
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
    batchDel() {
      if (this.selectedList.length > 0) {
        let obj = {
          idList: this.selectedList,
        };
        this.$confirm("确定删除选中的登录记录?", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        }).then(() => {
          subapi._w.clamGame.deleteBatchNotice(obj).then((res) => {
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
          message: "请至少选择一个需要删除的登录记录",
          type: "warning",
        });
      }
    },

    //新增登录记录
    AddNotices() {
      this.isAdd = false;
      this.actParams = {
        id: "s",
      };
    },
    editNotice(id) {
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
