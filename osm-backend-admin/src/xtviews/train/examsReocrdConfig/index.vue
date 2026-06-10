/**
 * 课程分类配置
 */
<template>
  <div class="userTag_main" v-if="isAdd && isDetail && isEdit ">
    <div class="title">课程分类管理</div>
    <xt-table-page
      class="xt_table_page"
      :columns="columns"
      :data="datas"
      :total="total"
      tableTitle="课程分类列表"
      :route-data="routeData"
      :buttons-in-row="false"
      :showPageSize="false"
      @on-change="getData"
    >
    </xt-table-page>
 </div>

  <AddCourseClassification :actParams="actParams" @closeForm="isAdd = true" v-else-if="!isAdd" />
  <DetailCourseClassification :actParams="actParams" @closeForm="isDetail = true"  v-else-if="!isDetail"/>
  <EditCourseClassification :actParams="actParams" @closeForm="isEdit = true"  v-else-if="!isEdit"/>
</template>

<script>
import subapi from "@/api/subapi";
import XtTablePage from "_c/XtTablePage/index";
import { formatDateTime } from "@/utils/utils.js";
import AddCourseClassification from "./addCourseClassification.vue";
import DetailCourseClassification from "./detailCourseClassification.vue";
import EditCourseClassification from "./editEditCourseClassification.vue";
export default {
  components: { XtTablePage,AddCourseClassification,DetailCourseClassification,EditCourseClassification },
  data() {
    return {
      total: 0,
      id: "",
      datas: [],
      loadingUrlShort: false,
      autoReplyList: {},
      isShowFooter: false,
      routeData: { name: "train_examsReocrdConfig_index" },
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
        {
          title: "试卷详情",
          key: "title",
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
          title: "结果",
          key: "state",
          width: 120,
          align: "center",
          searchable: true,
          selectlist:[
            {name:'未开始',value:'0'},
            {name:'进行中/未提交',value:'1'},
            {name:'未通过',value:'2'},
            {name:'已通过',value:'3'}
          ],
          formatter: function (row) {
            return `<span class="el-tag el-tag--medium ${row.state == '0' ? "el-tag--info" : row.state == '1' ? "el-tag--warning" : row.state == '2' ? "el-tag--danger" : "el-tag--success"}">${row.state == '0' ? "未开始" : row.state == '1' ? "进行中/中途退出" : row.state == '2' ? "未通过" : "已通过"}</span>`;
          },
        },
        {
          title: "考试类型",
          key: "examType",
          width: 120,
          align: "center",
          searchable: true,
          selectlist:[
            {name:'课程考试',value:'1'},
            {name:'活动考试',value:'2'},
          ],
          formatter: function (row) {
            return `<span class="el-tag el-tag--medium"}>${row.examType == '1' ? '课程考试' : '活动考试'}</span>`;
          },
        },
        {
          title: "参与考试用户openid",
          key: "openId",
          minWidth: 180,
          align: "center",
          formatter: function (row) {
            return `<span>${row.openId ? row.openId : "-"}</span>`;
          },
        },
        {
          title: "参与考试用户phone",
          key: "phone",
          minWidth: 180,
          align: "center",
          formatter: function (row) {
            return `<span>${row.phone ? row.phone : "-"}</span>`;
          },
        },
        {
          title: "通过需要分数",
          key: "qualifyScore",
          minWidth: 180,
          align: "center",
          formatter: function (row) {
            return `<span>${row.qualifyScore ? row.qualifyScore : "0"}</span>`;
          },
        },
        {
          title: "用户本次考试分数",
          key: "userScore",
          minWidth: 180,
          align: "center",
          formatter: function (row) {
            return `<span>${row.qualifyScore ? row.qualifyScore : "0"}</span>`;
          },
        },
        {
          title: "用时（分钟）",
          key: "userTime",
          minWidth: 180,
          align: "center",
          formatter: function (row) {
            return `<span>${row.userTime ? row.userTime : "不足1分钟"}</span>`;
          },
        },
        {
          title: "考试时间",
          key: "joinExamTime",
          minWidth: 180,
          align: "center",
          formatter: function (row) {
            return formatDateTime(row.joinExamTime);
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
        }
      ];
      return arr;
    },
  },
  created() {

  },
  methods: {
    //分页获取课程分类列表
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);
      subapi._w.trainManage.getExamRecordPageList(this.pageOpitons).then((res) => {
        if (res.err === 0) {
          this.$store.commit("user/SET_TABLELOADING", false);
          this.datas = res.data.list;
          this.total = res.data.total;
        }
      });
    },
    getData(val) {
      if (val) {
        console.log(val);
        // 如果没设置examType,则默认为课程考试
        if(!val.examType){
          val.examType = '1'
        }
        this.pageOpitons = val;

        this.getDatas();
      }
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
