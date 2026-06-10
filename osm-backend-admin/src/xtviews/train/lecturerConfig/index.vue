/**
 * 讲师配置
 */
<template>
  <div class="userTag_main" v-if="isAdd && isDetail && isEdit ">
    <div class="title">讲师管理</div>
    <xt-table-page
      class="xt_table_page"
      :columns="columns"
      :data="datas"
      :total="total"
      tableTitle="讲师列表"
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
          >新增讲师</el-button
        >
      </template>
    </xt-table-page>
 </div>

  <AddLecturer :actParams="actParams" @closeForm="isAdd = true" v-else-if="!isAdd" />
  <DetailLecturer :actParams="actParams" @closeForm="isDetail = true"  v-else-if="!isDetail"/>
  <EditLecturer :actParams="actParams" @closeForm="isEdit = true"  v-else-if="!isEdit"/>
</template>

<script>
import subapi from "@/api/subapi";
import XtTablePage from "_c/XtTablePage/index";
import { formatDateTime } from "@/utils/utils.js";
import AddLecturer from "./addLecturer.vue";
import DetailLecturer from "./detailLecturer.vue";
import EditLecturer from "./editLecturer.vue";
export default {
  components: { XtTablePage,AddLecturer,DetailLecturer,EditLecturer },
  data() {
    return {
      total: 0,
      id: "",
      datas: [],
      loadingUrlShort: false,
      autoReplyList: {},
      isShowFooter: false,
      routeData: { name: "train_lecturerConfig" },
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
          title: "姓名",
          key: "name",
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
          title: "主讲课程",
          key: "courseInfo",
          minWidth: 180,
          align: "center",
          formatter: function (row) {
            return `<span>${row.courseInfo ? row.courseInfo : "-"}</span>`;
          },
        },
        {
          title: "照片",
          key: "coverImage",
          minWidth: 180,
          align: "center",
          formatter: function (row) {
            return `<img loading="lazy" width='100%' src="${row.coverImage}" />`;
          },
        },
        {
          title: "个人经历",
          key: "experienceInfo",
          minWidth: 180,
          align: "center",
          formatter: function (row) {
            return `<span>${row.experienceInfo ? row.experienceInfo : "-"}</span>`;
          },
        },
        {
          title: "培训风格",
          key: "styleInfo",
          minWidth: 180,
          align: "center",
          formatter: function (row) {
            return `<span>${row.styleInfo ? row.styleInfo : "-"}</span>`;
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
          title: "职称",
          key: "academicTitle",
          minWidth: 180,
          align: "center",
          fixed: "right",
          formatter: function (row) {
            return `<span>${row.academicTitle ? row.academicTitle : "-"}</span>`;
          },
        },
        {
          title: "操作",
          key: "handleBtn",
          minWidth: 300,
          fixed: "right",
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
                    this.editNotice(params.row.id);
            
                  },
                },
              },
              "编辑讲师"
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
                    this.deleteLecturer(params.row.id);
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
    //分页获取讲师列表
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);
      subapi._w.trainManage.getLecturerPageList(this.pageOpitons).then((res) => {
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
    //删除讲师资源
    deleteLecturer(id) {
      this.$confirm("是否删除该讲师资源, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          subapi._w.trainManage.deleteLecturer({ id }).then((res) => {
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
        this.$confirm("确定删除选中的讲师资源?", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        }).then(() => {
          subapi._w.trainManage.deleteBatchLecturer(obj).then((res) => {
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
          message: "请至少选择一个要需要删除的讲师资源",
          type: "warning",
        });
      }
    },

    //新增讲师资源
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
