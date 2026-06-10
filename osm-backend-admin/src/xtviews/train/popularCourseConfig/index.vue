/**
 * 受欢迎课程配置
 */
<template>
  <div class="userTag_main" v-if="isAdd && isDetail && isEdit ">
    <div class="title">受欢迎课程管理</div>
    <xt-table-page
      class="xt_table_page"
      :columns="columns"
      :data="datas"
      :total="total"
      tableTitle="受欢迎课程列表"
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
        <el-button size="mini" type="primary" icon="el-icon-circle-plus" @click="add"
          >新增受欢迎课程</el-button
        >
      </template>
    </xt-table-page>
 </div>

  <AddPopularCourse :actParams="actParams" @closeForm="isAdd = true" v-else-if="!isAdd" />
  <DetailPopularCourse :actParams="actParams" @closeForm="isDetail = true"  v-else-if="!isDetail"/>
  <EditPopularCourse :actParams="actParams" @closeForm="isEdit = true"  v-else-if="!isEdit"/>
</template>

<script>
import subapi from "@/api/subapi";
import XtTablePage from "_c/XtTablePage/index";
import { formatDateTime } from "@/utils/utils.js";
import AddPopularCourse from "./addPopularCourse.vue";
import DetailPopularCourse from "./detailPopularCourse.vue";
import EditPopularCourse from "./editPopularCourse.vue"; 
export default {
  components: { XtTablePage,AddPopularCourse,DetailPopularCourse,EditPopularCourse},
  data() {
    return {
      total: 0,
      id: "",
      datas: [],
      loadingUrlShort: false,
      autoReplyList: {},
      isShowFooter: false,
      routeData: { name: "train_popularCourseConfig_index" },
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
          title: "受欢迎课程名称",
          key: "title",
          minWidth: 180,
          align: "center",
          // link: true,
          fixed: "left",
          searchable: true,
          // eventHandler: (e) => {
          //   this.isDetail = false;
          //   this.actParams = {
          //     id: e.id,
          //   };
            
          // },
        },
        {
          title: "封面图",
          key: "coverImage",
          minWidth: 180,
          align: "center",
          fixed: "left",
          formatter: function (row) {
            return `<img loading="lazy" width='100%' src="${row.coverImage}" />`;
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
          title: "受欢迎课程编码",
          key: "courseNumber",
          minWidth: 180,
          align: "center",
          searchable: true,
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
          title: "受欢迎课程介绍",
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
                    this.edit(params.row.id, params.row.courseId, params.row.indexNo);
            
                  },
                },
              },
              "编辑受欢迎课程"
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
                    this.delete(params.row.id);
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
    //分页获取受欢迎课程列表
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);
      subapi._w.trainManage.getPopularCoursePageList(this.pageOpitons).then((res) => {
        if (res.err === 0) {
          this.$store.commit("user/SET_TABLELOADING", false);
          this.datas = res.data.list;
          this.datas.forEach((ele) => {
            ele.title = ele.trainCourse.title;
            ele.coverImage = ele.trainCourse.coverImage;
          });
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
    //删除受欢迎课程
    delete(id) {
      this.$confirm("是否删除该受欢迎课程, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          subapi._w.trainManage.deletePopularCourse({ id }).then((res) => {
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
        this.$confirm("确定删除选中的受欢迎课程?", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        }).then(() => {
          subapi._w.trainManage.deleteBatchPopularCourse(obj).then((res) => {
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
          message: "请至少选择一个要需要删除的受欢迎课程",
          type: "warning",
        });
      }
    },

    //新增受欢迎课程
    add() {
      this.isAdd = false;
      this.actParams = {
        id: "s",
      };
    },
    edit(id,courseId,indexNo) {
      this.isEdit = false;
      this.actParams = {
        id: id,
        courseId:courseId,
        indexNo:indexNo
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
