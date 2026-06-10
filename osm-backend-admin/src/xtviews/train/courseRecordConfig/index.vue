/**
 * 课程分类配置
 */
<template>
  <div class="userTag_main" v-if="isAdd && isDetail && isEdit ">
    <div class="title">学习记录管理</div>
    <xt-table-page
      class="xt_table_page"
      :columns="columns"
      :data="datas"
      :total="total"
      tableTitle="学习记录列表"
      :route-data="routeData"
      :buttons-in-row="false"
      :showPageSize="false"
      @on-change="getData"
      @selectChange="selectChange"
    >
      <template slot="tableHeaderRight">
        <el-button size="mini" type="primary" icon="el-icon-download" @click="onExport">导出学习记录</el-button>
      </template>
    </xt-table-page>
 </div>
  <DetailCourseClassification :actParams="actParams" @closeForm="isDetail = true"  v-else-if="!isDetail"/>
</template>

<script>
import subapi from "@/api/subapi";
import XtTablePage from "_c/XtTablePage/index";
import { formatDateTime } from "@/utils/utils.js";
import DetailCourseClassification from "./detailCourseClassification.vue";
export default {
  components: { XtTablePage,DetailCourseClassification },
  data() {
    return {
      total: 0,
      id: "",
      datas: [],
      loadingUrlShort: false,
      autoReplyList: {},
      isShowFooter: false,
      routeData: { name: "train_courseRecordConfig_index" },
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
          title: "课程名称",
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
          title: "课程编码",
          key: "courseNumber",
          minWidth: 180,
          align: "center",
          formatter: function (row) {
            return `<span>${row.courseNumber ? row.courseNumber : "-"}</span>`;
          },
        },
        {
          title: "学习人",
          key: "name",
          minWidth: 180,
          align: "center",
          searchable: true,
          formatter: function (row) {
            return `<span>${row.name ? row.name : "-"}</span>`;
          },
        },
        {
          title: "学习人openid",
          key: "openid",
          minWidth: 180,
          align: "center",
          searchable: true,
          formatter: function (row) {
            return `<span>${row.openid ? row.openid : "-"}</span>`;
          },
        },
        {
          title: "学习人手机号",
          key: "phone",
          minWidth: 180,
          align: "center",
          searchable: true,
          formatter: function (row) {
            return `<span>${row.phone ? row.phone : "-"}</span>`;
          },
        },
        {
          title: "学习进度",
          key: "studyStatus",
          width: 120,
          align: "center",
          searchable: true,
          selectlist: [
            { name: "未学习", value: "0" },
            { name: "学习中", value: "1" },
            { name: "已学习", value: "2" },
          ],
          formatter: function (row) {
            return `<span class="el-tag el-tag--medium">${
              row.studyStatus == "0" ? "未学习" : row.studyStatus == "1" ? "学习中" : row.studyStatus == "2" ? "已学习" : '未知状态' 
            }</span>`;
          },
        },
        {
          title: "完课时间",
          key: "completionTime",
          width: 120,
          align: "center",
          formatter: function (row) {
            return `<span>${
              row.completionTime ? formatDateTime(row.completionTime) : "-"
            }</span>`;
          },
        },
        {
          title: "考试进度",
          key: "examStatus",
          width: 120,
          align: "center",
          searchable: true,
          selectlist: [
            { name: "未考试", value: "0" },
            { name: "考试中", value: "1" },
            { name: "已通过考试", value: "2" },
            { name: "未通过考试", value: "3" },
          ],
          formatter: function (row) {
            return `<span class="el-tag el-tag--medium">${
              row.examStatus == "0" ? "未考试" : row.examStatus == "1" ? "考试中" : row.examStatus == "2" ? "已通过考试" : row.examStatus == "3" ? "未通过考试" : '未知状态'
            }</span>`;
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
          title: "更新时间",
          key: "updateAt",
          minWidth: 180,
          align: "center",
          formatter: function (row) {
            return formatDateTime(row.updateAt);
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
      subapi._w.trainManage.getStudyHistoryPageList(this.pageOpitons).then((res) => {
        if (res.err === 0) {
          this.$store.commit("user/SET_TABLELOADING", false);
          this.datas = res.data.list;
          this.datas.forEach((ele) => {
            ele.title = ele.trainCourse ? ele.trainCourse.title : '';
          });
          this.total = res.data.total;
        }
      });
    },
    getData(val) {
      if (val) {
        this.pageOpitons = val;
        this.pageOpitons.studyType = '1';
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
  
    },
    //删除课程分类
    deleteMultimedia(id) {
      this.$confirm("是否删除该课程分类, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          subapi._w.trainManage.deleteCourseClassification({ id }).then((res) => {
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
        this.$confirm("确定删除选中的课程分类?", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        }).then(() => {
          subapi._w.trainManage.deleteBatchCourseClassification(obj).then((res) => {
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
          message: "请至少选择一个要需要删除的课程分类",
          type: "warning",
        });
      }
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
        .catch(() => {});
    },
    doExport2(vars) {
      subapi._w.trainManage.exportTrainStudyHistory(vars).then((res) => {
        const link = document.createElement("a");
        let blob = new Blob([res], { type: "application/vnd.ms-excel" });
        link.style.display = "none";
        link.href = URL.createObjectURL(blob);
        link.download = `课程学习记录.xlsx`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      });
    },

    //新增课程分类
    AddNotices() {
      this.isAdd = false;
      this.actParams = {
        id: "s",
      };
    },
    editNotice(id) {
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
