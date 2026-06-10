<template>
  <div class="userTag_main">
    <div class="title">{{title}}</div>
    <xt-table-page class="xt_table_page" :columns="columns" :data="datas" :total="total" :tableTitle="title + '列表'"
      :route-data="routeData" :buttons-in-row="false" :showPageSize="false" @on-change="getData">
    </xt-table-page>
    <el-dialog :visible.sync="isEdit" width="60%" custom-class="dialog-box"
      center>
      <template slot="title">
        <div class="fixed-header">
          <span>试卷详情</span>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import mrzzapi from "@/api/mrzzapi";
import XtTablePage from "_c/XtTablePage/index";
import { formatDateTime } from "@/utils/utils.js";
export default {
  components: {
    XtTablePage,
  },
  data() {
    return {
      routeData: { name: "activityManage_dataExport_activity_index" },
      title: "小程序活动",
      total: 0,
      datas: [],
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
      isAdd: false,
      isEdit: false,
      actParams: {
        id: "",
      },
      loading: false,
    };
  },
  computed: {
    columns() {
      let arr = [
        {
          title: "活动",
          key: "title",
          minWidth: 120,
          align: "center",
          link: true,
          fixed: "left",
          eventHandler: (e) => {
            this.isEdit = true;
            this.actParams = {
              id: e.id,
            };
          },
        },
        {
          title: "进行状态",
          key: "ac_status_text",
          minWidth: 120,
          align: "center",
          formatter: function (row) {
            const now = new Date()
            const start = new Date(row.start_at)
            const end = new Date(row.end_at)
            let statusText = '已结束'
            let tagClass = 'el-tag--info'
            if (now < start) {
              statusText = '未开始'
              tagClass = 'el-tag--warning'
            } else if (now <= end) {
              statusText = '进行中'
              tagClass = 'el-tag--success'
            }
            return `<span class="el-tag el-tag--medium ${tagClass}">${statusText}</span>`
          },
        },
        {
          title: "活动时间",
          key: "createAt",
          minWidth: 200,
          align: "center",
          formatter: function (row) {
            return `<span>
              ${row.start_at} 至 ${row.end_at}</span>`;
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
                  type: "primary",
                  icon: "el-icon-download",
                  plain: true,
                  round: true,
                },
                on: {
                  click: () => {
                    this.onExport(params.row.gift_ids,params.row.title);
                  },
                },
              },
              "导出活动数据"
            );
            btns = [btn1];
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
      mrzzapi._z.bhacManage.getPageRecord(this.pageOpitons).then((res) => {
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
    onExport(gift_ids,title) {
      this.$confirm("确定导出该记录?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          this.doExport2({ gift_ids },title);
        })
        .catch(() => { });
    },
    doExport2(vars, title) {
      const loadingInstance = this.$loading({
        lock: true,
        text: '正在导出，请稍候...',
        spinner: 'el-icon-loading',
        background: 'rgba(0, 0, 0, 0.7)'
      })
      mrzzapi._z.bhacManage.exportRecord(vars).then((res) => {
        const link = document.createElement('a')
        const blob = new Blob([res], { type: 'application/vnd.ms-excel' })
        link.style.display = 'none'
        link.href = URL.createObjectURL(blob)
        link.download = title + '.xlsx'
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
      }).finally(() => {
        loadingInstance.close()
      })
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
