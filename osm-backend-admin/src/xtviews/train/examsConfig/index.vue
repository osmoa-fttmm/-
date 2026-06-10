/**
 * 考试配置
 */
<template>
  <div class="userTag_main" v-if="isAdd && isDetail && isEdit ">
    <div class="title">考试管理</div>
    <xt-table-page
      class="xt_table_page"
      :columns="columns"
      :data="datas"
      :total="total"
      tableTitle="考试列表"
      :route-data="routeData"
      :buttons-in-row="false"
      :showPageSize="false"
      @on-change="getData"
      @selectChange="selectChange"
    >
      <template slot="tableHeaderRight">
        <el-button size="mini" type="danger" @click="batchDel"
          >批量删除</el-button
        >
        <el-button size="mini" type="primary" @click="addQuestions"
          >新增考试</el-button
        >
      </template>
    </xt-table-page>
  </div>
  <AddExam :actParams="actParams" @closeForm="isAdd = true" v-else-if="!isAdd" />
  <DetailExam :actParams="actParams" @closeForm="isDetail = true"  v-else-if="!isDetail"/>
  <EditExam :actParams="actParams" @closeForm="isEdit = true"  v-else-if="!isEdit"/>
</template>

<script>
import subapi from "@/api/subapi";
import XtTablePage from "_c/XtTablePage/index";
import { formatDateTime } from "@/utils/utils.js";
import AddExam from "./addExam.vue";
import DetailExam from "./detailExam.vue";
import EditExam from "./editExam.vue";
import { examButtonType } from "@/utils/formatterConfig";
export default {
  components: { XtTablePage,AddExam,DetailExam,EditExam },
  data() {
    return {
      total: 0,
      id: "",
      datas: [],
      loadingUrlShort: false,
      autoReplyList: {},
      isShowFooter: false,
      routeData: { name: "train_examsConfig" },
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
    };
    
  },
  computed: {
    columns() {
      let arr = [
        { title: "", key: "selection", align: "center" },
        {
          title: "考试标题",
          key: "title",
          minWidth: 180,
          align: "center",
          fixed:"left",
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
          title: "试卷总分数",
          key: "totalScore",
          minWidth: 180,
          align: "center",
        },
        {
          title: "考试通过分数线",
          key: "qualifyScore",
          minWidth: 180,
          align: "center",
        },
        {
          title: "考试说明",
          key: "content",
          minWidth: 180,
          align: "center",
          formatter: function (row) {
            return row.content ? row.content : "无说明";
          },
        },
        {
          title: "千人千面模板名称",
          key: "scopeTemplateId",
          minWidth: 180,
          align: "center",
        },


        {
          title: "答题总时长（分钟）",
          key: "totalTime",
          minWidth: 180,
          align: "center",
        },
        {
          title: "总题目数量",
          key: "radioCount",
          minWidth: 180,
          align: "center",
          formatter: function (row) {
            return row.radioCount+row.multiCount+row.judgeCount;
          },
        },
        {
          title: "总分",
          key: "radioScore",
          minWidth: 180,
          align: "center",
          formatter: function (row) {
            return row.radioCount*row.radioScore+row.multiCount*row.multiScore+row.judgeCount*row.judgeScore;
          },
        },
        {
          title: "单选题数量",
          key: "radioCount",
          minWidth: 180,
          align: "center",
        },
        {
          title: "单选题每个分数",
          key: "radioScore",
          minWidth: 180,
          align: "center",
        },
        {
          title: "多选题数量",
          key: "multiCount",
          minWidth: 180,
          align: "center",
        },
        {
          title: "多选题每个分数",
          key: "multiScore",
          minWidth: 180,
          align: "center",
        },
        {
          title: "判断题数量",
          key: "judgeCount",
          minWidth: 180,
          align: "center",
        },
        {
          title: "判断题每个分数",
          key: "judgeScore",
          minWidth: 180,
          align: "center",
        },
        {
          title: "创建时间",
          key: "createAt",
          minWidth: 180,
          align: "center",
          formatter: function (row) {
            return formatDateTime(row.createAt);
          },
        },
        {
          title: "考试状态",
          key: "state",
          width: 120,
          align: "center",
          fixed:"right",
          searchable: true,
          selectlist:[
            {name:'未开始',value:'0'},
            {name:'进行中',value:'1'},
            {name:'已结束',value:'2'}
          ],
          formatter: function (row) {
            return `<span class="el-tag el-tag--medium ${examButtonType[row.state]}">${row.state == '0' ? "未开始" : row.state == '1' ? "进行中" : "已结束"}</span>`;
          },
        },
        {
          title: "操作",
          key: "handleBtn",
          minWidth: 300,
          align: "center",
          fixed:"right",
          render: (h, params) => {
            let btns = [];

            let btn2 = h(
              "el-button",
              {
                props: {
                  size: "mini",
                  type: "primary",
                  icon: "el-icon-edit",
                  plain: true,
                  round: true,
                },
                on: {
                  click: () => {
                    this.editQuestions(params.row.id);
            
                  },
                },
              },
              "编辑考试"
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
                    this.delQuestions(params.row.id);
                  },
                },
              },
              "删除"
            );
            btns = [ btn2,btn3];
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
      subapi._w.trainManage.getExamPageList(this.pageOpitons).then((res) => {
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
    //删除考试
    delQuestions(id) {
      this.$confirm("是否删除该考试, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          subapi._w.trainManage.deleteExam({ id }).then((res) => {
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
        this.$confirm("确定删除选中的考试?", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        }).then(() => {
          subapi._w.trainManage.deleteBatchExams(obj).then((res) => {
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
          message: "请至少选择一个需要删除的考试",
          type: "warning",
        });
      }
    },

    //新增考试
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
    formatDateTime,
  },
};
</script>
<style lang="scss" scoped>
.userTag_main {
  padding: 0 14px;
}
</style>
