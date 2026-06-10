<template>
  <div class="userTag_main">
    <div class="title">{{title}}</div>
    <xt-table-page class="xt_table_page" :columns="columns" :data="datas" :total="total" :tableTitle="title + '列表（考试逻辑复杂,试卷删除请联系管理员）'"
      :route-data="routeData" :buttons-in-row="false" :showPageSize="false" @on-change="getData">
      <template slot="tableHeaderRight">
        <el-button size="mini" type="primary" icon="el-icon-circle-plus-outline" @click="isAdd = true">新增试卷</el-button>
      </template>
    </xt-table-page>
    <el-dialog :visible.sync="isAdd" width="60%" custom-class="dialog-box"
      :close-on-click-modal="false" center>
      <template slot="title">
        <div class="fixed-header">
          <span>新增试卷</span>
        </div>
      </template>
      <div>
        <Add :actParams="actParams" @closeForm="choseAdd()" />
      </div>
    </el-dialog>
    <el-dialog :visible.sync="isEdit" width="60%" custom-class="dialog-box"
      :close-on-click-modal="false" center>
      <template slot="title">
        <div class="fixed-header">
          <span>试卷详情</span>
        </div>
      </template>
      <div>
        <Edit :actParams="actParams" @closeForm="choseEdit()" />
      </div>
    </el-dialog>
    <PreviewDialog ref="previewDialog" />
  </div>
</template>

<script>
import mrzzapi from "@/api/mrzzapi";
import XtTablePage from "_c/XtTablePage/index";
import { formatDateTime } from "@/utils/utils.js";
import Add from "./add.vue";
import Edit from "./edit.vue";
import PreviewDialog from "../questionsConfig/previewDialog.vue";

export default {
  components: {
    XtTablePage,
    Add,
    Edit,
    PreviewDialog,
  },
  data() {
    return {
      routeData: { name: "activityManage_bhftExam_activity_index" },
      title: "BA考试试卷",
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
      exporting: false,
    };
  },
  computed: {
    columns() {
      let arr = [
        {
          title: "试卷",
          key: "title",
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
          title: "上下线",
          key: "online_flag_text",
          minWidth: 120,
          align: "center",
          formatter: function (row) {
            return `<span class="el-tag el-tag--medium ${row.online_flag == "1" ? "el-tag--success" : "el-tag--info"
              }">${row.online_flag == "1" ? "上线" : "下线"
              }</span>`;
          },
        },
        {
          title: "答题模式",
          key: "question_mode",
          minWidth: 120,
          align: "center",
          formatter: function (row) {
            return `<span class="el-tag el-tag--medium ${row.question_mode == '1' ? 'el-tag--warning' : 'el-tag--success'}">${row.question_mode == '1' ? '随机模式' : '顺序模式'}</span>`;
          },
        },
        {
          title: "考后预览",
          key: "preview_mode",
          minWidth: 90,
          align: "center",
          render: (h, params) => {
            const isWrong = params.row.preview_mode == 2
            return h('el-tag', {
              props: { size: 'medium', type: isWrong ? 'warning' : 'success', effect: 'plain' },
              style: { cursor: 'pointer' },
              nativeOn: { click: () => { this.togglePreviewMode(params.row, !isWrong) } }
            }, isWrong ? '仅错题' : '全部')
          }
        },
        {
          title: "编码（excel导入时使用）",
          key: "testpaper_id",
          minWidth: 120,
          align: "center",
          formatter: function (row) {
            return `<span>
              ${row.testpaper_id}</span>`;
          },
        },
        {
          title: "关联题目数量",
          key: "question_nums",
          minWidth: 120,
          align: "center",
          formatter: function (row) {
            return `<span>
              ${row.question_nums}题</span>`;
          },
        },
        {
          title: "单选/多选/判断",
          key: "question_type1",
          minWidth: 120,
          align: "center",
          formatter: function (row) {
            return `<span>
              ${row.question_type1}题/${row.question_type2}题/${row.question_type3}题</span>`;
          },
        },
        {
          title: "总分",
          key: "question_nums",
          minWidth: 120,
          align: "center",
          formatter: function (row) {
            return `<span>
              ${row.question_nums * 5}</span>`;
          },
        },
        {
          title: "进行状态",
          key: "ac_status_text",
          minWidth: 120,
          align: "center",
          formatter: function (row) {
            return `<span class="el-tag el-tag--medium ${row.ac_status == "start" ? "el-tag--success" : row.ac_status == "unStart" ? "el-tag--warning" : "el-tag--info"
              }">${row.ac_status == "unStart" ? "未开始" : row.ac_status == "start" ? "进行中" : "已结束"
              }</span>`;
          },
        },
        {
          title: "已参与考试人次",
          key: "join_nums",
          minWidth: 120,
          align: "center",
          formatter: function (row) {
            return `<span>
              ${row.join_nums}</span>`;
          },
        },
        {
          title: "考试时间",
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
            let btnStats = h(
              "el-button",
              {
                props: { size: "mini", type: "success", icon: "el-icon-data-analysis", plain: true, round: true },
                on: { click: () => { this.$router.push({ path: '/activityManage/bhftExam/statistics/index', query: { testpaper_id: params.row.testpaper_id } }) } },
              },
              "查看统计"
            );
            let btnPreview = h(
              "el-button",
              {
                props: { size: "mini", type: "warning", icon: "el-icon-view", plain: true, round: true },
                on: { click: () => { this.$refs.previewDialog.open(params.row.id, params.row.testpaper_id) } },
              },
              "预览试卷"
            );
            let btn1 = h(
              "el-button",
              {
                props: { size: "mini", type: "primary", icon: "el-icon-download", plain: true, round: true, loading: this.exporting },
                on: { click: () => { this.onExport(params.row.testpaper_id, params.row.title); } },
              },
              this.exporting ? "导出中..." : "导出结果"
            );
            btns = [btnStats, btnPreview, btn1];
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
      mrzzapi._z.baExamManage.getPageRecord(this.pageOpitons).then((res) => {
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
    togglePreviewMode(row, val) {
      const mode = val ? 2 : 1
      mrzzapi._z.baExamManage.examUpdateRecord({ id: row.id, preview_mode: mode }).then(res => {
        if (res.err === 0) {
          this.$message.success(mode === 2 ? '已设为仅错题' : '已设为全部显示')
          this.getDatas()
        } else {
          this.$message.error(res.msg || '操作失败')
        }
      })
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
    onExport(testpaper_id,title) {
      this.$confirm("确定导出该记录?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          this.doExport2({ testpaper_id },title);
        })
        .catch(() => { });
    },
    doExport2(vars, title) {
      this.exporting = true;
      mrzzapi._z.baExamManage.exportRecord(vars).then((res) => {
        this.exporting = false;
        const link = document.createElement("a");
        let blob = new Blob([res], { type: "application/vnd.ms-excel" });
        link.style.display = "none";
        link.href = URL.createObjectURL(blob);
        link.download = title + `.xlsx`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }).catch(() => {
        this.exporting = false;
        this.$message.error('导出失败');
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
