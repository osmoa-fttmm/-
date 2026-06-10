<template>
  <div class="userTag_main">
    <div class="title">{{title}}</div>
    <xt-table-page class="xt_table_page" :columns="columns" :data="datas" :total="total" :tableTitle="title + '列表'"
      :route-data="routeData" :buttons-in-row="false" :showPageSize="false" @on-change="getData">
      <template slot="tableHeaderRight">
        <el-button size="mini" type="primary" icon="el-icon-circle-plus" @click="isAdd = true">新增</el-button>
      </template>
    </xt-table-page>
    <el-dialog :visible.sync="isAdd" width="60%" custom-class="dialog-box"
      center>
      <template slot="title">
        <div class="fixed-header">
          <span>新增</span>
        </div>
      </template>
      <div>
        <Add :actParams="actParams" @closeForm="choseAdd()" />
      </div>
    </el-dialog>
    <el-dialog :visible.sync="isEdit" width="60%" custom-class="dialog-box"
      center>
      <template slot="title">
        <div class="fixed-header">
          <span>详情</span>
        </div>
      </template>
      <div>
        <Edit :actParams="actParams" @closeForm="choseEdit()" />
      </div>
    </el-dialog>
  </div>
</template>

<script>
import mrzzapi from "@/api/mrzzapi";
import XtTablePage from "_c/XtTablePage/index";
import { formatDateTime } from "@/utils/utils.js";
import Add from "./add.vue";
import Edit from "./edit.vue";

export default {
  components: {
    XtTablePage,
    Add,
    Edit,
  },
  data() {
    return {
      // 路由
      routeData: { name: "activityManage_bhftSignin_administrator_index" },
      title: "活动管理",

      // 表格
      total: 0,
      datas: [],
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },

      // 弹窗
      isAdd: false,
      isEdit: false,
      actParams: {
        id: "",
      },

      // loading
      loading: false,
    };
  },
  computed: {
    columns() {
      let arr = [
        {
          title: "名称",
          key: "name",
          minWidth: 120,
          align: "center",
          link: true,
          fixed: "left",
          searchable: true,
          eventHandler: (e) => {
            this.isEdit = true;
            this.actParams = {
              id: e.id,
            };
          },
        },
        {
          title: "手机号",
          key: "phone",
          minWidth:120,
          align: "center",
          searchable: true,
          formatter: function (row) {
            return `<span>
              ${row.phone}</span>`;
          },
        },
        {
          title: "管理范围",
          key: "scope",
          width: 80,
          align: "center",
          searchable: true,
          selectlist: [
            { name: "全局", value: "global" },
            { name: "局部", value: "local" }
          ],
          formatter: function (row) {
            return `<span class="el-tag el-tag--medium ${row.scope == "global" ? "el-tag--success" : "el-tag--info"
              }">${row.scope == "global" ? "全局" : "局部"
              }</span>`;
          },
        },
        {
          title: "管理范围",
          key: "local_scope",
          width: 200,
          align: "center",
          formatter: function (row) {
            return `<span">${row.scope == "global" ? "全部活动" : row.local_scope_text
              }</span>`;
          },
        },
        {
          title: "上下线状态",
          key: "status",
          width: 80,
          align: "center",
          searchable: true,
          selectlist: [
            { name: "上线", value: "online" },
            { name: "下线", value: "offline" }
          ],
          formatter: function (row) {
            return `<span class="el-tag el-tag--medium ${row.status == "online" ? "el-tag--success" : "el-tag--info"
              }">${row.status == "online" ? "上线" : "下线"
              }</span>`;
          },
        },
        {
          title: "操作",
          key: "handleBtn",
          minWidth: 180,
          align: "center",
          fixed: "right",
          render: (h, params) => {
            let btns = [];
            let btn1 = h(
              "el-button",
              {
                props: {
                  size: "mini",
                  type: "danger",
                  icon: "el-icon-open",
                  plain: true,
                  round: true,
                },
                on: {
                  click: () => {
                    this.updateStatusOnline(params.row.id);
                  },
                },
              },
              "上线"
            );
            let btn2 = h(
              "el-button",
              {
                props: {
                  size: "mini",
                  type: "info",
                  icon: "el-icon-open",
                  plain: true,
                  round: true,
                },
                on: {
                  click: () => {
                    this.updateStatusOffline(params.row.id);
                  },
                },
              },
              "下线"
            );
            let btn3 = h(
              "el-button",
              {
                props: {
                  size: "mini",
                  type: "danger",
                  icon: "el-icon-delete",
                  plain: true,
                  round: true,
                },
                on: {
                  click: () => {
                    this.del(params.row.id);
                  },
                },
              },
              "删除"
            );
            if (params.row.status == "online") {
              btns = [btn2, btn3];
            } else {
              btns = [btn1, btn3];

            }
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
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);
      mrzzapi._z.bhftSigninAdministrator.getPageRecord(this.pageOpitons).then((res) => {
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
    del(id) {
      this.$confirm("是否删除, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          mrzzapi._z.bhftSigninAdministrator.deleteRecord({ id }).then((res) => {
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
    updateStatusOnline(id) {
      mrzzapi._z.bhftSigninAdministrator.onlineRecord({ id }).then((res) => {
        if (res.err === 0) {
          this.$message.success(res.msg);
          this.getDatas();
        } else {
          this.$message.error(res.msg);
        }
      });
    },
    updateStatusOffline(id) {
      mrzzapi._z.bhftSigninAdministrator.offlineRecord({ id }).then((res) => {
        if (res.err === 0) {
          this.$message.success(res.msg);
          this.getDatas();
        } else {
          this.$message.error(res.msg);
        }
      });
    },
    choseAdd() {
      this.isAdd = false;
      this.getDatas();
    },
    choseEdit() {
      this.isEdit = false;
      this.getDatas();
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

  .title{
    font-weight: 600;
    font-size: 24px;
    color: #409EFF;
    letter-spacing: 4px;
  }
  ::v-deep .dialog-box {
    max-height: 80%;
    // 隐藏滚动条
    &::-webkit-scrollbar {
      display: none;
    }
    .fixed-header-dialog .el-dialog__header {
      position: fixed;
      top: 0;
      width: 100%;
      z-index: 1000;
      /* 确保标题区域在最上层 */
    }
    .fixed-header-dialog .el-dialog__body {
      padding:0 !important;
      /* 根据标题区域的高度调整，防止内容被覆盖 */
    }
  }
}
</style>
