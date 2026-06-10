/**
 * 公告配置
 */
<template>
  <div class="userTag_main" v-if="isAdd && isDetail && isEdit && isCourseDetail ">
    <div class="title">公告管理</div>
    <xt-table-page class="xt_table_page" :columns="columns" :data="datas" :total="total" tableTitle="公告列表" :route-data="routeData" :buttons-in-row="false" :showPageSize="false" @on-change="getData"
      @selectChange="selectChange">
      <template slot="tableHeaderRight">
        <!-- <el-button size="mini" type="danger" icon="el-icon-delete-solid" @click="batchDel">批量删除</el-button>
        <el-button size="mini" type="primary" icon="el-icon-circle-plus" @click="AddNotices">新增公告</el-button> -->
      </template>
    </xt-table-page>
  </div>
  <!-- <Add :actParams="actParams" @closeForm="isAdd = true" v-else-if="!isAdd" />
  <Edit :actParams="actParams" @closeForm="isEdit = true" v-else-if="!isEdit" />
  <Detail :actParams="actParams" @closeForm="isDetail = true" v-else-if="!isDetail" /> -->
</template>

<script>
import subapi from "@/api/subapi";
import XtTablePage from "_c/XtTablePage/index";
import { formatDateTime } from "@/utils/utils.js";
// import Add from "./add.vue";
// import Detail from "./detail.vue";
// import Edit from "./edit.vue";
export default {
  components: {
    XtTablePage
  },
  data() {
    return {
      total: 0,
      id: "",
      datas: [],
      loadingUrlShort: false,
      autoReplyList: {},
      isShowFooter: false,
      routeData: { name: "activityManage_clamGame_dynamic_index" },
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
          title: "操作人openid",
          key: "openid",
          minWidth: 180,
          align: "center",
        },
        {
          title: "操作人手机号",
          key: "phone",
          minWidth: 180,
          align: "center",
        },
        {
          title: "好友openid",
          key: "friendOpenid",
          minWidth: 180,
          align: "center",
        },
        {
          title: "好友手机号",
          key: "friendPhone",
          minWidth: 180,
          align: "center",
        },
        {
          title: "动态类型",
          key: "operateType",
          width: 120,
          align: "center",
          searchable: true,
          selectlist: [
            { name: "喂食阳光", value: "1" },
            { name: "喂食藻类", value: "2" },
            { name: "帮好友投喂阳光", value: "3" },
            { name: "帮好友投喂藻类", value: "4" },
            { name: "领养珍珠蚌", value: "5" },
          ],
          formatter: function (row) {
            return `<span class="el-tag el-tag--medium ${
              row.operateType == "1" ? "el-tag--primary" : 
              row.operateType == "2" ? "el-tag--success" : 
              row.operateType == "3" ? "el-tag--info" : 
              row.operateType == "4" ? "el-tag--warning" : 
              "el-tag--danger"
            }">${
              row.operateType == "1" ? "喂食阳光" : 
              row.operateType == "2" ? "喂食藻类" : 
              row.operateType == "3" ? "帮好友投喂阳光" : 
              row.operateType == "4" ? "帮好友投喂藻类" : 
            "领养珍珠蚌"}</span>`;
          },
        },
        {
          title: "操作时间",
          key: "createAt",
          minWidth: 180,
          align: "center",
          searchtype: "daterange",
          searchable: true,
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
      subapi._w.clamGame.getDynamicPageList(this.pageOpitons).then((res) => {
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
    //删除公告
    delQuestions(id) {
      this.$confirm("是否删除该公告, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          subapi._w.clamGame.deleteNotice({ id }).then((res) => {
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
          subapi._w.clamGame.deleteBatchNotice(obj).then((res) => {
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
