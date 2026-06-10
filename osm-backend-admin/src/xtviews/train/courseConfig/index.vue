/**
 * 课程配置
 */
<template>
  <div class="userTag_main" v-if="isAdd && isDetail && isEdit ">
    <div class="title">课程管理</div>
    <xt-table-page
      class="xt_table_page"
      :columns="columns"
      :data="datas"
      :total="total"
      tableTitle="课程列表"
      :route-data="routeData"
      :buttons-in-row="false"
      :showPageSize="false"
      @on-change="getData"
      @selectChange="selectChange"
    >
      <template slot="tableHeaderRight">
        <el-button size="mini" type="danger" icon="el-icon-delete-solid" @click="batchDel"
          >批量删除</el-button
        >
        <el-button size="mini" type="primary" icon="el-icon-circle-plus" @click="AddNotices"
          >新增课程</el-button
        >
      </template>
    </xt-table-page>
 </div>

  <AddCourse :actParams="actParams" @closeForm="isAdd = true" v-else-if="!isAdd" />
  <DetailCourse :actParams="actParams" @closeForm="isDetail = true"  v-else-if="!isDetail"/>
  <EditDownload :actParams="actParams" @closeForm="isEdit = true"  v-else-if="!isEdit"/>
</template>

<script>
import subapi from "@/api/subapi";
import XtTablePage from "_c/XtTablePage/index";
import { formatDateTime } from "@/utils/utils.js";
import AddCourse from "./addCourse.vue";
import DetailCourse from "./detailCourse.vue";
import EditDownload from "./editDownload.vue";
export default {
  components: { XtTablePage,AddCourse,DetailCourse,EditDownload },
  data() {
    return {
      total: 0,
      id: "",
      datas: [],
      loadingUrlShort: false,
      autoReplyList: {},
      isShowFooter: false,
      routeData: { name: "train_courseConfig" },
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
          fixed: "left",
          searchable: true,
          eventHandler: (e) => {
            this.isDetail = false;
            this.actParams = {
              id: e.id,
            };
            
          },
        },
        {
          title: "状态",
          key: "delFlag",
          width: 120,
          align: "center",
          formatter: function (row) {
            return `<span class="el-tag el-tag--medium">${row.delFlag == '0' ? "正常" : "已删除"}</span>`;
          },
        },
        {
          title: "封面图",
          key: "coverImage",
          minWidth: 180,
          align: "center",
          fixed: "left",
          formatter: function (row) {
            return `<img loading="lazy" width='100px' src="${row.coverImage}" />`;
          },
        },
        {
          title: "千人千面模板名称",
          key: "scopeTemplateName",
          minWidth: 180,
          align: "center",
          formatter: function (row) {
            return `<span>${row.scopeTemplateName ? row.scopeTemplateName : "-"}</span>`;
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
          title: "分类",
          key: "classificationName",
          minWidth: 180,
          align: "center",
          formatter: function (row) {
            return `<span>${row.classificationName ? row.classificationName : "-"}</span>`;
          },
        },
        {
          title: "课程介绍",
          key: "info",
          minWidth: 180,
          align: "center",
          formatter: function (row) {
            return `<span>${row.info ? row.info : "-"}</span>`;
          },
        },
        {
          title: "完课预计时间",
          key: "reqNeedLearnTime",
          minWidth: 180,
          align: "center",
          formatter: function (row) {
            return `<span>${row.reqNeedLearnTime ? row.reqNeedLearnTime : "-"}</span>`;
          },
        },
        {
          title: "开课时间",
          key: "startTime",
          minWidth: 180,
          align: "center",
          formatter: function (row) {
            return formatDateTime(row.startTime);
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
          title: "结课时间",
          key: "endTime",
          minWidth: 180,
          align: "center",
          fixed: "right",
          formatter: function (row) {
            return formatDateTime(row.endTime);
          },
        }, 
        {
          title: "操作",
          key: "handleBtn",
          minWidth: 300,
          align: "center",
          fixed: "right",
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
                    this.editNotice(params.row.id);
            
                  },
                },
              },
              "编辑课程"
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
                    this.deleteCourse(params.row.id);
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

  },
  methods: {
    //分页获取课程列表
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);
      subapi._w.trainManage.getCoursePageList(this.pageOpitons).then((res) => {
        if (res.err === 0) {
          this.$store.commit("user/SET_TABLELOADING", false);
          this.datas = res.data.list;
          // foreach classificationName 去重
          this.datas.forEach((ele) => {
            let arr = [];
            let rs = ele.classificationName;
            if (rs) {
              rs.forEach((item) => {
                if (arr.indexOf(item) === -1){
                  arr.push(item);
                }
              });
              ele.classificationName = arr.join(",");
            }
          });
  
          this.total = res.data.total;
        }
      });
    },
    getData(val) {
      if (val) {
        this.pageOpitons = val;
        // this.pageOpitons.delFlag = 0;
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
    //删除课程
    deleteCourse(id) {
      this.$confirm("是否删除该课程, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          subapi._w.trainManage.deleteCourse({ id }).then((res) => {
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
        this.$confirm("确定删除选中的课程?", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        }).then(() => {
          subapi._w.trainManage.deleteBatchCourse(obj).then((res) => {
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
          message: "请至少选择一个要需要删除的课程",
          type: "warning",
        });
      }
    },

    //新增课程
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
