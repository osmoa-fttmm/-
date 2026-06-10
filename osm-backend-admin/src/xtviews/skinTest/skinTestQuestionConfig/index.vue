/**
 * 题目配置
 */
<template>
  <div class="userTag_main" v-if="isAdd && isDetail && isEdit ">
    <div class="title">题目管理</div>
    <xt-table-page
      class="xt_table_page"
      :columns="columns"
      :data="datas"
      :total="total"
      tableTitle="题目管理"
      :route-data="routeData"
      :buttons-in-row="false"
      :showPageSize="false"
      @on-change="getData"
    >
      <template slot="tableHeaderRight">
        <el-button size="mini" type="primary" icon="el-icon-circle-plus" @click="AddTypeConfigs"
          >新增问题</el-button
        >
      </template>
    </xt-table-page>
  </div>
  <AddQuestion :actParams="actParams" @closeForm="isAdd = true" v-else-if="!isAdd" />
  <DetailQuestion :actParams="actParams" @closeForm="isDetail = true"  v-else-if="!isDetail"/>
  <EditQuestion :actParams="actParams" @closeForm="isEdit = true"  v-else-if="!isEdit"/>
</template>

<script>
import subapi from "@/api/subapi";
import XtTablePage from "_c/XtTablePage/index";
import { formatDateTime } from "@/utils/utils.js";
import AddQuestion from "./addQuestion.vue";
import DetailQuestion from "./detailQuestion.vue";
import EditQuestion from "./editQuestion.vue";
export default {
  components: { XtTablePage,AddQuestion,DetailQuestion,EditQuestion },
  data() {
    return {
      total: 0,
      id: "",
      datas: [],
      loadingUrlShort: false,
      autoReplyList: {},
      isShowFooter: false,
      routeData: { name: "skinTest_skinTestQuestionConfig_index" },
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
      tableTitle: "题目列表",
    };
    
  },
  computed: {
    columns() {
      let arr = [
        {
          title: "题目",
          key: "name",
          minWidth: 180,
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
          title: "分类",
          key: "skinTypeName",
          minWidth: 180,
          align: "center",
          formatter: function (row) {
            return `<span>${row.skinTypeName ? row.skinTypeName : "-"}</span>`;
          },
        },
        {
          title: "选择类型",
          key: "chooseType",
          width: 120,
          align: "center",
          searchable: true,
          selectlist:[
            {name:'单选',value:'1'},
            {name:'多选',value:'2'}
          ],
          formatter: function (row) {
            return `<span class="el-tag el-tag--medium ${row.chooseType == '1' ? "el-tag--success" : "el-tag--warning"}">${row.chooseType == '1' ? "单选" : "多选"}</span>`;
          },
        },
        {
          title: "排序",
          key: "sort",
          minWidth: 180,
          align: "center",
          formatter: function (row) {
            return `<span>${row.sort ? row.sort : "0"}</span>`;
          },
        },
        {
          title: "题目分值",
          key: "score",
          minWidth: 180,
          align: "center",
          formatter: function (row) {
            return `<span>${row.score ? row.score : "0"}</span>`;
          },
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
          title: "备注",
          key: "remark",
          minWidth: 180,
          align: "center",
          formatter: function (row) {
            return `<span>${row.remark ? row.remark : "-"}</span>`;
          },
        },
        {
          title: "操作",
          key: "handleBtn",
          minWidth: 300,
          align: "center",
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
                    this.editTypeConfig(params.row.id);
            
                  },
                },
              },
              "编辑"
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
                    this.delType(params.row.id);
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
      subapi._w.skinTestManage.getQuestionPageList(this.pageOpitons).then((res) => {
        if (res.err === 0) {
          this.$store.commit("user/SET_TABLELOADING", false);
          this.datas = res.data.list;
          // 编辑计算每一个题目中的skinTestQuestions数组的长度及总分值
          let totalScore = 0;
          this.datas.forEach((ele) => {
            if(ele.skinTestQuestions == null){
              ele.skinTestQuestions = [];
            }
            ele.skinTestQuestionsLength = ele.skinTestQuestions.length;
            totalScore = totalScore + parseInt(ele.score);
          });
          this.total = res.data.total;
          // tableTitle 题目列表（当前总分值：）
          this.tableTitle = `题目列表（当前总分值：${totalScore}）`;
          console.log(this.tableTitle);
        }
      });
    },
    getData(val) {
      if (val) {
        this.pageOpitons = val;
        this.pageOpitons.type = '1';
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
    //删除题目
    delType(id) {
      this.$confirm("是否删除该题目, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          subapi._w.skinTestManage.delQuestion({ id }).then((res) => {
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

    //新增题目
    AddTypeConfigs() {
      this.isAdd = false;
      this.actParams = {
        id: "s",
      };
    },
    editTypeConfig(id) {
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
