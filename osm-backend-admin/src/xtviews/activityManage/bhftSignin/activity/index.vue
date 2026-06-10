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
      top="8vh" center>
      <template slot="title">
        <div class="fixed-header">
          <span>新增</span>
        </div>
      </template>
      <div class="dialog-body-wrap">
        <Add :actParams="actParams" @closeForm="choseAdd()" />
      </div>
    </el-dialog>
    <el-dialog :visible.sync="isEdit" width="60%" custom-class="dialog-box"
      top="8vh" center>
      <template slot="title">
        <div class="fixed-header">
          <span>详情</span>
        </div>
      </template>
      <div class="dialog-body-wrap">
        <Edit :actParams="actParams" @closeForm="choseEdit()" />
      </div>
    </el-dialog>
    <!-- 多门店改造 2026-05-26：>3 家门店时点"详情"弹出完整列表 -->
    <el-dialog :visible.sync="isShowStores" width="40%" :title="`「${currentStoresName}」参与门店（共 ${currentStoresList.length} 家）`" top="12vh">
      <div class="stores-detail-list">
        <el-tag v-for="(s, idx) in currentStoresList" :key="s.id || idx" size="small" type="info" style="margin:4px;">
          {{ s.name || '(未命名)' }}
        </el-tag>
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
      routeData: { name: "activityManage_bhftSignin_activity_index" },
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
      // 多门店"详情"弹窗（>3 家时使用）
      isShowStores: false,
      currentStoresName: "",
      currentStoresList: [],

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
          title: "关联礼品",
          key: "relation_gift",
          minWidth: 100,
          align: "center",
          formatter: function (row) {
            return `<div style="display: flex; justify-content: center; align-items: center; height: 100%;">  
              <img src="${row.gift_info.cover_image}" style="width: 80px; height: auto; object-fit: contain;" />  
            </div>`;
          },
        },
        {
          title: "关联礼品名称",
          key: "gift_title",
          minWidth: 120,
          align: "center",
          formatter: function (row) {
            return `<span>
              ${row.gift_info.title}</span>`;
          },
        },
        {
          title: "关联门店",
          key: "store_name",
          minWidth: 240,
          align: "center",
          // 多门店改造 2026-05-26：后端返回 store_info_list 数组；≤3 chip 直显，>3 显前 2 + "等 N 家·详情"按钮
          render: (h, params) => {
            const list = Array.isArray(params.row.store_info_list) && params.row.store_info_list.length
              ? params.row.store_info_list
              : (params.row.store_info && params.row.store_info.id ? [params.row.store_info] : []);
            if (!list.length) {
              return h("span", { style: "color:#909399;" }, "—");
            }
            const mkTag = (s) => h("el-tag", {
              props: { size: "mini", type: "info" },
              style: "margin:2px 3px;",
            }, s.name || "(未命名)");
            if (list.length <= 3) {
              return h("div", { style: "display:flex;flex-wrap:wrap;justify-content:center;" }, list.map(mkTag));
            }
            return h("div", { style: "display:flex;flex-wrap:wrap;align-items:center;justify-content:center;" }, [
              mkTag(list[0]),
              mkTag(list[1]),
              h("el-button", {
                props: { type: "text", size: "mini" },
                style: "margin-left:4px;",
                on: {
                  click: () => {
                    this.currentStoresName = params.row.name;
                    this.currentStoresList = list;
                    this.isShowStores = true;
                  },
                },
              }, `等 ${list.length} 家·详情`),
            ]);
          },
        },
        {
          title: "进行状态",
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
          title: "核销方式",
          key: "auto_write_off",
          width: 90,
          align: "center",
          formatter: function (row) {
            // DB TINYINT(1)：1=自动核销 / 0=人工核销；用 == 兼容字符串与数字
            return `<span class="el-tag el-tag--medium ${row.auto_write_off == 1 ? "el-tag--success" : "el-tag--warning"
              }">${row.auto_write_off == 1 ? "自动" : "人工"
              }</span>`;
          },
        },
        {
          title: "开始结束时间",
          key: "createAt",
          minWidth: 200,
          align: "center",
          searchable: true,
          searchtype: "daterange",
          formatter: function (row) {
            return `<span>
              ${row.start_at} - ${row.end_at}</span>`;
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
      mrzzapi._z.bhftSigninActivity.getPageRecord(this.pageOpitons).then((res) => {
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
          mrzzapi._z.bhftSigninActivity.deleteRecord({ id }).then((res) => {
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
      mrzzapi._z.bhftSigninActivity.onlineRecord({ id }).then((res) => {
        if (res.err === 0) {
          this.$message.success(res.msg);
          this.getDatas();
        } else {
          this.$message.error(res.msg);
        }
      });
    },
    updateStatusOffline(id) {
      mrzzapi._z.bhftSigninActivity.offlineRecord({ id }).then((res) => {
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
      this.actParams = {
        id: "",
      };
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
  // dialog 三段式：header 固定 + body 内部滚动 + footer 锚定底部
  // 关键：用 flex column 强制让 .el-dialog__body 占据 body 区，再让子组件 .goods_main 用 flex:1 + min-height:0 接管滚动
  // 旧方案 max-height: 80% 不生效根因：el-dialog 默认是 inline-block 高度由内容撑，% 单位无父级高度参考
  ::v-deep .dialog-box {
    display: flex;
    flex-direction: column;
    max-height: 84vh; // 视口 - top 8vh - bottom 8vh
    margin-bottom: 0; // el-dialog 默认 margin-bottom: 50px，挤压视口
    // 隐藏滚动条
    &::-webkit-scrollbar {
      display: none;
    }
    .el-dialog__header {
      flex-shrink: 0;
    }
    .el-dialog__body {
      flex: 1;
      min-height: 0; // flex 子项必须显式 min-height:0 才允许子滚动容器收缩
      overflow: hidden; // 滚动唯一来源是子组件 .goods_main
      padding: 0 !important;
      display: flex;
      flex-direction: column;
    }
    .dialog-body-wrap {
      flex: 1;
      min-height: 0;
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }
  }
}
</style>
