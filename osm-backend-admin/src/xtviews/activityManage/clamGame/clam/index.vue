/**
 * 珍珠蚌配置配置
 */
<template>
  <div class="userTag_main" v-if="isAdd && isDetail && isEdit && isCourseDetail ">
    <div class="title">珍珠蚌配置管理(当前仅可配置1种珍珠蚌)</div>
    <xt-table-page class="xt_table_page" :columns="columns" :data="datas" :total="total" tableTitle="珍珠蚌配置列表" :route-data="routeData" :buttons-in-row="false" :showPageSize="false" @on-change="getData"
      @selectChange="selectChange">
      <template slot="tableHeaderRight">
        <!-- <el-button size="mini" type="danger" icon="el-icon-delete-solid" @click="batchDel">批量删除</el-button> -->
        <el-button v-if="isShowFooter" size="mini" type="primary" icon="el-icon-circle-plus" @click="AddNotices">新增珍珠蚌配置</el-button>
      </template>
    </xt-table-page>
  </div>
  <Add :actParams="actParams" @closeForm="isAdd = true" v-else-if="!isAdd" />
  <Edit :actParams="actParams" @closeForm="isEdit = true" v-else-if="!isEdit" />
  <Detail :actParams="actParams" @closeForm="isDetail = true" v-else-if="!isDetail" />
</template>

<script>
import subapi from "@/api/subapi";
import XtTablePage from "_c/XtTablePage/index";
import { formatDateTime } from "@/utils/utils.js";
import Add from "./add.vue";
import Detail from "./detail.vue";
import Edit from "./edit.vue";
export default {
  components: {
    XtTablePage,
    Add,
    Edit,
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
      routeData: { name: "activityManage_clamGame_clam_index" },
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
      isShowAdd: false,
    };
  },
  computed: {
    columns() {
      let arr = [
        { title: "", key: "selection", align: "center" },
        {
          title: "珍珠蚌名称",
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
          title: "领养所需积分",
          key: "integral",
          minWidth: 180,
          align: "center",
          formatter: function (row) {
            return `<span>${row.integral ? row.integral : "未配置"}</span>`;
          },
        },
        {
          title: "上线状态",
          key: "status",
          width: 120,
          align: "center",
          searchable: true,
          
          selectlist: [
            { name: "上线", value: "1" },
            { name: "未上线", value: "0" },
          ],
          formatter: function (row) {
            return `<span class="el-tag el-tag--medium ${
              row.status == "1" ? "el-tag--success" : "el-tag--info"
            }">${row.status == "1" ? "上线" : "下线"}</span>`;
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
              "编辑珍珠蚌配置"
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
            btns = [btn2];
            // btns = [btn2, btn3];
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
      subapi._w.clamGame.getClamPageList(this.pageOpitons).then((res) => {
        if (res.err === 0) {
          this.$store.commit("user/SET_TABLELOADING", false);
          this.datas = res.data.list;
          this.total = res.data.total;
          // total > 0 ? (this.isShowFooter = false) : (this.isShowFooter = true);
          if (this.datas.length > 0) {
            this.isShowFooter = false;
          } else {
            this.isShowFooter = true;
          }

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
    //删除珍珠蚌配置
    delQuestions(id) {
      this.$confirm("是否删除该珍珠蚌配置, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          subapi._w.clamGame.deleteClam({ id }).then((res) => {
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
        this.$confirm("确定删除选中的珍珠蚌配置?", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        }).then(() => {
          subapi._w.clamGame.deleteBatchClam(obj).then((res) => {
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
          message: "请至少选择一个需要删除的珍珠蚌配置",
          type: "warning",
        });
      }
    },

    //新增珍珠蚌配置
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
