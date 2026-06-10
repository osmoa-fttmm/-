<template>
  <div class="userTag_main">
    <div class="title">{{title}}</div>
    <xt-table-page class="xt_table_page" :columns="columns" :data="datas" :total="total" :tableTitle="title + '列表'"
      :route-data="routeData" :buttons-in-row="false" :showPageSize="false" @on-change="getData">
      <template slot="tableHeaderRight">
        <!-- <el-button size="mini" type="primary" icon="el-icon-circle-plus" @click="isAdd = true">新增</el-button> -->
        <el-button size="mini" type="primary" plain icon="el-icon-bottom" @click="onExport">导出记录</el-button>
        <!-- <el-button size="mini" type="primary" plain icon="el-icon-bottom" @click="onExport2">导出记录2</el-button> -->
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
        <Add :actParams="actParams" @closeForm="choseAdd()" />     </div>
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
      routeData: { name: "activityManage_machineAc_order_index" },
      title: "派样机订单",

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
          title: "取货码",
          key: "sessioncode",
          minWidth: 120,
          align: "center",
          link: true,
          fixed: "left",
          searchable: true,
          // eventHandler: (e) => {
          //   this.isEdit = true;
          //   this.actParams = {
          //     id: e.id,
          //   };
          // },
        },
        
        {
          title: "机器编号",
          key: "machine_id",
          width: 120,
          align: "center",
          formatter: function (row) {
            return `<span>${row.machine_id} </span>`;
          },
        },
        {
          title: "创建时间",
          key: "create_at",
          width: 120,
          align: "center",
          formatter: function (row) {
            return `<span>${row.create_at} </span>`;
          },
        },
        {
          title: "过期时间",
          key: "ex_at",
          width: 120,
          align: "center",
          formatter: function (row) {
            return `<span>${row.ex_at} </span>`;
          },
        },
        {
          title: "生成方式",
          key: "create_type",
          width: 120,
          align: "center",
          formatter: function (row) {
            return `<span>${row.create_type == 'manual' ? '人工生成' : '自助生成'} </span>`;
          },
        },
        {
          title: "核销方式",
          key: "type",
          width: 120,
          align: "center",
          formatter: function (row) {
            return `<span>${row.type == 'manual' ? '人工核销' : '自助核销'} </span>`;
          },
        },
        {
          title: "是否已输入",
          key: "is_input",
          width: 120,
          align: "center",
          formatter: function (row) {
            return `<span>${row.is_input == '1' ? '已输入' : '未输入'} </span>`;
          },
        },
        {
          title: "出货结果",
          key: "status",
          width: 120,
          align: "center",
          formatter: function (row) {
            return `<span>${row.status == '0' ? '出货成功' : 
              row.status == '1' ? '出货失败' : 
              row.status == '-1' ? '出货结果未知' : 
              row.status == '2' ? '等待取货结果回传' : 
              '等待取货'} </span>`;
          },
        },
        // {
        //   title: "操作",
        //   key: "handleBtn",
        //   minWidth: 180,
        //   align: "center",
        //   fixed: "right",
        //   render: (h, params) => {
        //     let btns = [];
        //     let btn1 = h(
        //       "el-button",
        //       {
        //         props: {
        //           size: "mini",
        //           type: "danger",
        //           icon: "el-icon-open",
        //           plain: true,
        //           round: true,
        //         },
        //         on: {
        //           click: () => {
        //             this.updateStatusOnline(params.row.id);
        //           },
        //         },
        //       },
        //       "上线"
        //     );
        //     let btn2 = h(
        //       "el-button",
        //       {
        //         props: {
        //           size: "mini",
        //           type: "info",
        //           icon: "el-icon-open",
        //           plain: true,
        //           round: true,
        //         },
        //         on: {
        //           click: () => {
        //             this.updateStatusOffline(params.row.id);
        //           },
        //         },
        //       },
        //       "下线"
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
        //             this.del(params.row.id);
        //           },
        //         },
        //       },
        //       "删除"
        //     );
        //     if (params.row.status == "online") {
        //       btns = [btn2, btn3];
        //     } else {
        //       btns = [btn1, btn3];

        //     }
        //     return h("div", btns);
        //   },
        // },
      ];
      return arr;
    },
  },
  created() {
  },
  methods: {
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);
      mrzzapi._z.vmcOrder.getPageRecord(this.pageOpitons).then((res) => {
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
          mrzzapi._z.interfacePopupManage.deleteRecord({ id }).then((res) => {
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
      mrzzapi._z.interfacePopupManage.onlineRecord({ id }).then((res) => {
        if (res.err === 0) {
          this.$message.success(res.msg);
          this.getDatas();
        } else {
          this.$message.error(res.msg);
        }
      });
    },
    updateStatusOffline(id) {
      mrzzapi._z.interfacePopupManage.offlineRecord({ id }).then((res) => {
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
    onExport() {
      const da = JSON.parse(JSON.stringify(this.pageOpitons));
      delete da.pagesize;
      delete da.currpage;
      this.$confirm("确定导出该记录?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          this.doExport2(da);
        })
        .catch(() => { });
    },
    onExport2() {
      const da = JSON.parse(JSON.stringify(this.pageOpitons));
      delete da.pagesize;
      delete da.currpage;
      this.$confirm("确定导出该记录?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          this.doExport3(da);
        })
        .catch(() => { });
    },
    doExport2(vars) {
      mrzzapi._z.vmcOrder.exportOrder(vars).then((res) => {
        const link = document.createElement("a");
        let blob = new Blob([res], { type: "application/vnd.ms-excel" });
        link.style.display = "none";
        link.href = URL.createObjectURL(blob);
        link.download = `订单记录.xlsx`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      });
    },
    doExport3(vars) {
      mrzzapi._z.exchangeGift.exportRecord(vars).then((res) => {
        const link = document.createElement("a");
        let blob = new Blob([res], { type: "application/vnd.ms-excel" });
        link.style.display = "none";
        link.href = URL.createObjectURL(blob);
        link.download = `兑换记录.xlsx`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      });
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
