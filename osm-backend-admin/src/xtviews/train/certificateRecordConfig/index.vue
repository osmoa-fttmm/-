/**
 * 课程分类配置
 */
<template>
  <div class="userTag_main" v-if="isAdd && isDetail && isEdit ">
    <div class="title">证书发放记录</div>
    <xt-table-page class="xt_table_page" :columns="columns" :data="datas" :total="total" tableTitle="证书发放记录列表" :route-data="routeData" :buttons-in-row="false" :showPageSize="false"
      @on-change="getData" @selectChange="selectChange">
    </xt-table-page>
  </div>
  <Detail :actParams="actParams" @closeForm="isDetail = true"  v-else-if="!isDetail"/>
</template>

<script>
import subapi from "@/api/subapi";
import XtTablePage from "_c/XtTablePage/index";
import { formatDateTime } from "@/utils/utils.js";
import Detail from "./detail.vue";
export default {
  components: {
    XtTablePage,
    Detail
  },
  data() {
    return {
      total: 0,
      id: "",
      datas: [],
      loadingUrlShort: false,
      autoReplyList: {},
      isShowFooter: false,
      routeData: { name: "train_certificateRecordConfig_index" },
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
          title: "课程名称",
          key: "title",
          minWidth: 180,
          align: "center",
          link: true,
          searchable: true,
          eventHandler: (e) => {
            this.isDetail = false;
            this.actParams = {
              id: e.courseId,
            };
            
          },
        },
        {
          title: "用户openid",
          key: "openid",
          minWidth: 180,
          align: "center",
          searchable: true,
          formatter: function (row) {
            return `<span>${row.openid ? row.openid : "-"}</span>`;
          },
        },
        {
          title: "用户手机号",
          key: "phone",
          minWidth: 180,
          align: "center",
          searchable: true,
          formatter: function (row) {
            return `<span>${row.phone ? row.phone : "-"}</span>`;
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
      ];
      return arr;
    },
  },
  created() {},
  methods: {
    //分页获取课程分类列表
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);
      subapi._w.trainManage
        .getCertificateRecordPageList(this.pageOpitons)
        .then((res) => {
          if (res.err === 0) {
            this.$store.commit("user/SET_TABLELOADING", false);
            this.datas = res.data.list;
            this.datas.forEach((ele) => {
              ele.title = ele.trainCourse
                ? ele.trainCourse.title
                : "-";
            });
            this.total = res.data.total;
            console.log(this.datas);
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
    },
    //删除课程分类
    deleteMultimedia(id) {
      this.$confirm("是否删除该课程分类, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          subapi._w.trainManage
            .deleteCourseClassification({ id })
            .then((res) => {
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
          subapi._w.trainManage
            .deleteBatchCourseClassification(obj)
            .then((res) => {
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
