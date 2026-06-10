/**
* 试题配置
*/
<template>
  <div class="userTag_main" v-if="isAdd && isDetail && isEdit">
    <div class="title">试题管理</div>
    <xt-table-page class="xt_table_page" :columns="columns" :data="datas" :total="total" tableTitle="试题列表"
      :route-data="routeData" :buttons-in-row="false" :showPageSize="false" @on-change="getData"
      @selectChange="selectChange">
      <template slot="tableHeaderRight">
        <el-button size="mini" type="primary" @click="downloadTecFile" icon="el-icon-download" plain>
          excel导入教程下载
        </el-button>
        <el-button size="mini" type="primary" @click="downloadTemFile" icon="el-icon-download" plain>
          excel导入模板下载
        </el-button>
        <el-button size="mini" type="primary" @click="upLoadExcel" icon="el-icon-upload2">
          导入excel
        </el-button>
        <el-button size="mini" type="danger" @click="batchDel" icon="el-icon-delete" :disabled="selectedList.length === 0">
          批量删除 {{ selectedList.length > 0 ? '(' + selectedList.length + ')' : '' }}
        </el-button>
        <el-button size="mini" type="primary" @click="addQuestions" icon="el-icon-circle-plus-outline">新增试题</el-button>
      </template>
    </xt-table-page>
    <UploadExcel ref="uploadExcelRef" @on-success="getDatas" />
  </div>

  <AddQuestion :actParams="actParams" @closeForm="isAdd = true" v-else-if="!isAdd" />
  <DetailQuestion :actParams="actParams" @closeForm="isDetail = true" v-else-if="!isDetail" />
  <EditQuestion :actParams="actParams" @closeForm="isEdit = true" v-else-if="!isEdit" />
</template>

<script>
import mrzzapi from "@/api/mrzzapi";
import XtTablePage from "_c/XtTablePage/index";
import { formatDateTime } from "@/utils/utils.js";
import AddQuestion from "./addQuestion.vue";
import DetailQuestion from "./detailQuestion.vue";
import EditQuestion from "./editQuestion.vue";
import { questionsButtonType } from "@/utils/formatterConfig";
import UploadExcel from "./uploadExcel";

export default {
  components: { XtTablePage, AddQuestion, DetailQuestion, EditQuestion, UploadExcel },
  data() {
    return {
      total: 0,
      id: "",
      datas: [],
      loadingUrlShort: false,
      autoReplyList: {},
      isShowFooter: false,
      routeData: { name: "activityManage_bhftExam_questionsConfig_index" },
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
      dialogTitle: "",
      loading: false,
      isAdd: true,
      actParams: {
        id: "",
      },
      isDetail: true,
      isEdit: true,
      selectedList: [],
      examList: [],
    };
  },
  computed: {
    columns() {
      let arr = [
        {
          title: "试题名称",
          key: "title",
          minWidth: 360,
          align: "center",
          link: true,
          searchable: true,
          eventHandler: (e) => {
            this.isDetail = false;
            this.actParams = {
              id: e.id,
            };
          },
        },
        {
          title: "类型",
          key: "type",
          width: 120,
          align: "center",
          searchable: true,
          selectlist: [
            { name: "单选题", value: "1" },
            { name: "多选题", value: "2" },
            { name: "判断题", value: "3" },
          ],
          formatter: function (row) {
            return `<span class="el-tag el-tag--medium ${questionsButtonType[row.type]
              }">${row.type == "1" ? "单选题" : row.type == "2" ? "多选题" : "判断题"
              }</span>`;
          },
        },
        {
          title: "关联试卷",
          key: "testpaper_id",
          minWidth: 180,
          align: "center",
          searchable: true,
          selectlist: this.examList,
          formatter: function (row) {
            return row.examName ? row.examName : "未关联试卷";
          },
        },
        {
          title: "操作",
          key: "handleBtn",
          minWidth: 120,
          align: "center",
          render: (h, params) => {
            let btns = [];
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
                    this.delQuestions(params.row.id);
                  },
                },
              },
              "删除"
            );
            btns = [btn3];
            return h("div", btns);
          },
        },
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
      mrzzapi._z.baExamManage.getQuertionPageRecord(this.pageOpitons).then((res) => {
        if (res.err === 0) {
          this.$store.commit("user/SET_TABLELOADING", false);
          this.datas = res.data.list;
          // labelName [xx,xx] => xx,xx
          this.datas.forEach((ele) => {
            if (ele.labelName) {
              ele.labelName = ele.labelName.join(",");
            }
          });
          this.total = res.data.total;
        }
      });
    },
    getData(val) {
      if (val) {
        this.pageOpitons = val;
        delete this.pageOpitons.labelName;
        this.getDatas();
        this.getExamSelectList();
      }
    },
    /** 获取标签选择列表 */
    getExamSelectList() {
      mrzzapi._z.baExamManage.getExamSelectList({}).then((res) => {
        if (res.err === 0) {
          let rs = res.data.list;
          rs.forEach((ele) => {
            ele.name = ele.title;
            ele.value = ele.testpaper_id;
          });
          this.examList = rs;
        }
      });
    },
    selectChange(val) {
      let arr = [];
      if (val.length > 0) {
        val.forEach((ele) => {
          arr.push(ele.id);
        });
      }
      this.selectedList = arr;
    },
    //删除试题
    delQuestions(id) {
      this.$confirm("是否删除该试题, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          mrzzapi._z.baExamManage.deleteQuestionRecord({ id }).then((res) => {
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
    batchDel() {
      if (this.selectedList.length > 0) {
        let obj = {
          idList: this.selectedList,
        };
        this.$confirm("确定删除选中的 " + this.selectedList.length + " 道题目？", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        }).then(() => {
          mrzzapi._z.baExamManage.batchDeleteQuestions(obj).then((res) => {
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
          message: "请至少选择一个需要删除的试题",
          type: "warning",
        });
      }
    },

    //新增试题
    addQuestions() {
      this.isAdd = false;
      this.actParams = {
        id: "s",
      };
    },
    editQuestions(id) {
      this.isEdit = false;
      this.actParams = {
        id: id,
      };
    },
    closeForm(ref) {
      this.$refs[ref].resetFields();
    },
    // 导入excel
    upLoadExcel() {
      this.isShowFooter = true;
      this.$nextTick(() => {
        this.$refs.uploadExcelRef.openDialog({});
      });
    },
    downloadTemFile() {
      window.open("https://zfs.osmyxy.com/admin/zip/小程序BA考试试题导入模板V1.0_20250906.xlsx");
    },
    downloadTecFile() {
      window.open("https://zfs.osmyxy.com/admin/zip/BA考试试题excel导入教程.docx");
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
