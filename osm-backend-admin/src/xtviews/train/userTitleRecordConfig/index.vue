/**
 * 头衔发放记录管理
 */
<template>
  <div class="userTag_main" v-if="isAdd && isDetail && isEdit ">
    <div class="title">头衔发放记录管理</div>
    <xt-table-page
      class="xt_table_page"
      :columns="columns"
      :data="datas"
      :total="total"
      tableTitle="头衔发放记录清单"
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
      routeData: { name: "train_userTitleRecordConfig_index" },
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
          searchable: true,
          eventHandler: (e) => {
            this.isDetail = false;
            this.actParams = {
              id: e.id,
            };
            
          },
        },
        {
          title: "手机号",
          key: "phone",
          minWidth: 180,
          align: "center",
          formatter: function (row) {
            return `<span>${row.phone ? row.phone : "-"}</span>`;
          },
        },
        {
          title: "发放头衔名称",
          key: "titleName",
          minWidth: 180,
          align: "center",
          formatter: function (row) {
            return `<span>${row.titleName ? row.titleName : "-"}</span>`;
          },
        },
        {
          title: "发放时间",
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
                    this.deleteMultimedia(params.row.id);
                  },
                },
              },
              "删除"
            );
            btns = [ btn3];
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
    //分页获取课程分类列表
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);
      subapi._w.trainManage.getTrainFansTitlePageList(this.pageOpitons).then((res) => {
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
  
    },
    //删除课程分类
    deleteMultimedia(id) {
      this.$confirm("是否删除该头衔发放记录, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          subapi._w.trainManage.deleteTrainFansTitle({ id }).then((res) => {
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
        this.$confirm("确定删除选中的头衔发放记录?", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        }).then(() => {
          subapi._w.trainManage.deleteBatchTrainFansTitle(obj).then((res) => {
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
          message: "请至少选择一个要需要删除的头衔发放记录",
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
