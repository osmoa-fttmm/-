<template>
  <div class="userTag_main">
    <div class="title">{{title}}</div>
    <xt-table-page class="xt_table_page" :columns="columns" :data="datas" :total="total" :tableTitle="title + '列表'"
      :route-data="routeData" :buttons-in-row="false" :showPageSize="false" @on-change="getData">
      <template slot="tableHeaderRight">
        <el-button size="mini" type="primary" plain icon="el-icon-bottom" @click="onExport">导出记录</el-button>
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
import { del } from "vue";

export default {
  components: {
    XtTablePage,
    Add,
    Edit,
  },
  data() {
    return {
      // 路由
      routeData: { name: "activityManage_bhftSignin_record_index" },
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

      activityList: [],

      // loading
      loading: false,
    };
  },
  computed: {
    columns() {
      let arr = [
        {
          title: "领取人手机号",
          key: "getphone",
          minWidth: 80,
          align: "center",
          fixed: "left",
          searchable: true,
        },
        {
          title: "签到活动",
          key: "ac_id",
          minWidth:80,
          align: "center",
          searchable: true,
          selectlist: this.activityList,
          formatter: function (row) {
            return `<span>
              ${row.activity_info.name}</span>`;
          },
        },
        {
          title: "关联礼品",
          key: "activity_info_gift_info_title",
          minWidth:80,
          align: "center",
          formatter: function (row) {
            return `<span>
              ${row.activity_info.gift_info.title}</span>`;
          },
        },
        {
          title: "领取状态",
          key: "status",
          width: 180,
          align: "center",
          searchable: true,
          selectlist: [
            { name: "初始化订单（未发放）", value: "init" },
            { name: "未发放", value: "unsend" },
            { name: "已发放", value: "send" },
            { name: "发放失败", value: "fail" }
          ],
          formatter: function (row) {
            return `<span class="el-tag el-tag--medium ${row.status == "send" ? "el-tag--success" : "el-tag--info"
              }">${row.status == "send" ? "已发放" : row.status == "unsend" ? "未发放" : row.status == "fail" ? "发放失败" : "初始化订单（未发放）"
              }</span>`;
          },
        },
        {
          title: "关联门店",
          key: "store_info_name",
          width: 200,
          align: "center",
          formatter: function (row) {
            return `<span">${row.store_info.name}</span>`;
          },
        },
        {
          title: "创建时间",
          key: "create_at",
          minWidth: 80,
          align: "center",
          formatter: function (row) {
            return `<span>
              ${row.create_at}</span>`;
          },
        },

      ];
      return arr;
    },
  },
  created() {
    this.getSelectList();
  },
  methods: {
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);
      mrzzapi._z.bhftSigninRecord.getPageRecord(this.pageOpitons).then((res) => {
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
    getSelectList() {
            mrzzapi._z.bhftSigninActivity
                .getSelectList({})
                .then((res) => {
                    if (res.err === 0) {
                        let arr = [];
                        let rs = res.data.list;
                        rs.forEach((ele) => {
                            arr.push({
                                name: ele.name,
                                value: ele.id,
                            });
                        });
                        this.activityList = arr;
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
      delete da.activity_info_name;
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
    doExport2(vars) {
      console.log(vars);
      mrzzapi._z.bhftSigninRecord.exportRecord(vars).then((res) => {
        const link = document.createElement("a");
        let blob = new Blob([res], { type: "application/vnd.ms-excel" });
        link.style.display = "none";
        link.href = URL.createObjectURL(blob);
        link.download = `签到礼发放记录.xlsx`;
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
