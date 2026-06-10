/**
 * 公告配置
 */
<template>
  <div class="userTag_main" v-if="isAdd && isDetail && isEdit && isCourseDetail ">
    <div class="title">公告管理</div>
    <xt-table-page class="xt_table_page" :columns="columns" :data="datas" :total="total" tableTitle="公告列表" :route-data="routeData" :buttons-in-row="false" :showPageSize="false" @on-change="getData"
      @selectChange="selectChange">
      <template slot="tableHeaderRight">
        <el-button size="mini" type="danger" icon="el-icon-delete-solid" @click="batchDel">批量删除</el-button>
        <el-button size="mini" type="primary" icon="el-icon-circle-plus" @click="AddNotices">新增公告</el-button>
      </template>
    </xt-table-page>
  </div>
  <AddNotice :actParams="actParams" @closeForm="isAdd = true" v-else-if="!isAdd" />
  <DetailNotice :actParams="actParams" @closeForm="isDetail = true" v-else-if="!isDetail" />
  <EditNotice :actParams="actParams" @closeForm="isEdit = true" v-else-if="!isEdit" />
  <DetailCourse :actParams="actParams" @closeForm="isCourseDetail = true" v-else-if="!isCourseDetail" />
</template>

<script>
import subapi from "@/api/subapi";
import XtTablePage from "_c/XtTablePage/index";
import { formatDateTime } from "@/utils/utils.js";
import AddNotice from "./addNotice.vue";
import DetailNotice from "./detailNotice.vue";
import EditNotice from "./editNotice.vue";
import DetailCourse from "../courseConfig/detailCourse.vue";
export default {
  components: {
    XtTablePage,
    AddNotice,
    DetailNotice,
    EditNotice,
    DetailCourse,
  },
  data() {
    return {
      total: 0,
      id: "",
      datas: [],
      loadingUrlShort: false,
      autoReplyList: {},
      isShowFooter: false,
      routeData: { name: "train_announcementConfig" },
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
      dialogTitle: "",
      loading: false,
      isAdd: true,
      isCourseDetail: true,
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
          title: "公告内容",
          key: "content",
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
          title: "类型",
          key: "type",
          width: 120,
          align: "center",
          fixed: "left",
          searchable: true,
          selectlist: [
            { name: "主页公告", value: "1" },
            { name: "课程公告", value: "2" },
          ],
          formatter: function (row) {
            return `<span class="el-tag el-tag--medium ${
              row.type == "1" ? "el-tag--success" : "el-tag--warning"
            }">${row.type == "1" ? "主页公告" : "课程公告"}</span>`;
          },
        },

        {
          title: "千人千面模板",
          key: "scopeTemplateName",
          minWidth: 180,
          align: "center",
          formatter: function (row) {
            return `<span>${
              row.scopeTemplateName ? row.scopeTemplateName : "-"
            }</span>`;
          },
        },
        {
          title: "关联课程编码",
          key: "courseNumber",
          minWidth: 180,
          align: "center",
          formatter: function (row) {
            return `<span>${row.courseNumber ? row.courseNumber : "-"}</span>`;
          },
        },
        {
          title: "关联课程名称",
          key: "trainCourseName",
          minWidth: 180,
          align: "center",
          link: true,
          eventHandler: (e) => {
            this.isCourseDetail = false;
            this.actParams = {
              id: e.courseId,
            };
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
          title: "上线状态",
          key: "online",
          width: 120,
          align: "center",
          searchable: true,
          fixed: "right",
          selectlist: [
            { name: "上线", value: "1" },
            { name: "未上线", value: "0" },
          ],
          formatter: function (row) {
            return `<span class="el-tag el-tag--medium ${
              row.online == "1" ? "el-tag--success" : "el-tag--info"
            }">${row.online == "1" ? "上线" : "未上线"}</span>`;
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
              "编辑公告"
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
            btns = [btn2, btn3];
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
      subapi._w.trainManage.getNoticePageList(this.pageOpitons).then((res) => {
        if (res.err === 0) {
          this.$store.commit("user/SET_TABLELOADING", false);
          this.datas = res.data.list;
          this.datas.forEach((ele) => {
            ele.trainCourseName = ele.trainCourse && ele.trainCourse.title ? ele.trainCourse.title : '';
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
    //删除公告
    delQuestions(id) {
      this.$confirm("是否删除该公告, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          subapi._w.trainManage.deleteNotice({ id }).then((res) => {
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
        this.$confirm("确定删除选中的公告?", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        }).then(() => {
          subapi._w.trainManage.deleteBatchNotice(obj).then((res) => {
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
          message: "请至少选择一个需要删除的公告",
          type: "warning",
        });
      }
    },

    //新增公告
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
