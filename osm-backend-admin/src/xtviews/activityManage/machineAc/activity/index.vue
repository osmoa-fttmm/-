<template>
  <div class="userTag_main">
    <div class="title">{{ title }}</div>
    <xt-table-page class="xt_table_page" :columns="columns" :data="datas" :total="total" :tableTitle="title + '列表'"
      :route-data="routeData" :buttons-in-row="false" :showPageSize="false" @on-change="getData">
      <template slot="tableHeaderRight">
        <el-button size="mini" type="primary" icon="el-icon-circle-plus" @click="isAdd = true">新增</el-button>
      </template>
    </xt-table-page>
    <el-dialog :visible.sync="isAdd" width="60%" custom-class="dialog-box" center>
      <template slot="title">
        <div class="fixed-header">
          <span>新增</span>
        </div>
      </template>
      <div>
        <Add :actParams="actParams" @closeForm="choseAdd()" />
      </div>
    </el-dialog>
    <el-dialog :visible.sync="isEdit" width="60%" custom-class="dialog-box" center>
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
      routeData: { name: "activityManage_machineAc_activity_index" },
      title: "派样机活动",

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
          title: "活动上线状态",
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
          title: "活动进行状态",
          key: "ac_status",
          width: 80,
          align: "center",
          selectlist: [
            { name: "未开始", value: "unStart" },
            { name: "进行中", value: "start" },
            { name: "已结束", value: "end" }
          ],
          formatter: function (row) {
            return `<span class="el-tag el-tag--medium ${row.ac_status == "start" ? "el-tag--success" : row.ac_status == "unStart" ? "el-tag--warning" : "el-tag--info"
              }">${row.ac_status == "unStart" ? "未开始" : row.ac_status == "start" ? "进行中" : "已结束"
              }</span>`;
          },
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
          title: "机器名称",
          key: "machine_name",
          width: 120,
          align: "center",
          formatter: function (row) {
            return `<span>${row.machine_name} </span>`;
          },
        },
        {
          title: "绑定门店",
          key: "store_name",
          width: 120,
          align: "center",
          formatter: function (row) {
            return `<span>${row.store_name} </span>`;
          },
        },
        {
          title: "二维码",
          key: "qr_url",
          minWidth: 180,
          align: "center",
          formatter: function (row) {
            return `<div style="display: flex; justify-content: center; align-items: center; height: 100%;">  
              <img src="${row.qr_url}" style="width: 100px; height: auto; object-fit: contain;" />  
            </div>`;
          },
        },
        {
          title: "开始时间",
          key: "start_at",
          width: 120,
          align: "center",
          formatter: function (row) {
            return `<span>${row.start_at} </span>`;
          },
        },
        {
          title: "结束时间",
          key: "end_at",
          width: 120,
          align: "center",
          formatter: function (row) {
            return `<span>${row.end_at} </span>`;
          },
        },
        {
          title: "[用户生成]取货码有效期（分钟）",
          key: "limit_time",
          width: 120,
          align: "center",
          formatter: function (row) {
            return `<span>${row.limit_time} </span>`;
          },
        },
        {
          title: "[系统生成]取货码有效期（分钟）",
          key: "admin_limit_time",
          width: 120,
          align: "center",
          formatter: function (row) {
            return `<span>${row.admin_limit_time} </span>`;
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
                  type: "success",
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
            let btn4 = h(
              "el-button",
              {
                props: {
                  size: "mini",
                  type: "primary",
                  icon: "el-icon-download",
                  plain: true,
                  round: true,
                },
                on: {
                  click: () => {
                    this.downloadImage(params.row.qr_url);
                  },
                },
              },
              "下载小程序码"
            );
            if (params.row.status == "online") {
              btns = [btn2, btn3, btn4];
            } else {
              btns = [btn1, btn3, btn4];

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
      mrzzapi._z.vmcAc.getPageRecord(this.pageOpitons).then((res) => {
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
          mrzzapi._z.vmcAc.deleteRecord({ id }).then((res) => {
            if (res.err === 0) {
              this.$message.success(res.msg);
              this.getDatas();
            } else {
              this.$message.error(res.data);
            }
          });
        })
        .catch(() => { });
    },
    updateStatusOnline(id) {
      mrzzapi._z.vmcAc.onlineRecord({ id }).then((res) => {
        if (res.err === 0) {
          this.$message.success(res.msg);
          this.getDatas();
        } else {
          this.$message.error(res.data);
        }
      });
    },
    updateStatusOffline(id) {
      mrzzapi._z.vmcAc.offlineRecord({ id }).then((res) => {
        if (res.err === 0) {
          this.$message.success(res.msg);
          this.getDatas();
        } else {
          this.$message.error(res.data);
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
    downloadImage(url) {
      this.download(url);
    },
    download(url) {
      const link = document.createElement("a");
      link.style.display = "none";
      link.href = url;
      link.download = `小程序二维码`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    },
    formatDateTime,
  },
};
</script>
<style lang="scss" scoped>
.userTag_main {
  padding: 0 14px;

  .title {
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
      padding: 0 !important;
      /* 根据标题区域的高度调整，防止内容被覆盖 */
    }
  }
}
</style>
