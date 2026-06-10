/**
 * 门店活动配置配置
 */
<template>
  <div class="userTag_main" v-if="isAdd && isDetail && isEdit && isCourseDetail ">
    <div class="title">门店活动配置管理</div>
    <xt-table-page class="xt_table_page" 
      :columns="columns" 
      :data="datas" 
      :total="total" 
      tableTitle="门店活动配置列表"
      :route-data="routeData" 
      :buttons-in-row="false" 
      :showPageSize="false" 
      @on-change="getData"
     >
      <template slot="tableHeaderRight">
        <el-button size="mini" type="primary" icon="el-icon-circle-plus" @click="addStoreActivity">新增活动</el-button>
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
      datas: [],
      routeData: { 
        name: "activityManage_storeActivity_index_index" 
      },
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
      isAdd: true,
      isCourseDetail: true,
      actParams: {
        id: "",
      },
      isDetail: true,
      isEdit: true,
    };
  },
  computed: {
    columns() {
      let arr = [
        {
          title: "活动名称",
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
          title: "类型",
          key: "type",
          width: 180,
          align: "center",
          searchable: true,
          selectlist:[
            {name:'消费者扫码领取礼品',value:'1'},
            {name:'消费者扫码去抽奖',value:'2'}
          ],
          formatter: function (row) {
            return `<span class="el-tag el-tag--medium ${row.type == '1' ? "el-tag--success" : "el-tag--infp"}">${row.type == '1' ? "消费者扫码领取礼品" : "消费者扫码去抽奖"}</span>`;
          },
        },
        {
          title: "是否长期活动",
          key: "isLongTerm",
          width: 120,
          align: "center",
          searchable: true,
          selectlist:[
            {name:'是',value:'1'},
            {name:'否',value:'2'}
          ],
          formatter: function (row) {
            return `<span class="el-tag el-tag--medium ${row.isLongTerm == '1' ? "el-tag--success" : "el-tag--infp"}">${row.isLongTerm == '1' ? "是" : "否"}</span>`;
          },

        },
        {
          title: "活动开始时间",
          key: "startTime",
          minWidth: 120,
          align: "center",
          formatter: function (row) {
            return `<span>${row.startTime ? formatDateTime(row.startTime) : "-"}</span>`;
          },
        },
        {
          title: "活动结束时间",
          key: "endTime",
          minWidth: 120,
          align: "center",
          formatter: function (row) {
            return `<span>${row.endTime ? formatDateTime(row.endTime) : "-"}</span>`;
          },
        },
        {
          title: "可参与层级",
          key: "canParticipateLevelList",
          minWidth: 120,
          align: "center",
          formatter: function (row) {
            return `<span>${row.canParticipateLevelList ? row.canParticipateLevelList : "-"}</span>`;
          },
        },
        {
          title: "可参与部门",
          key: "canParticipateDepartmentList",
          minWidth: 120,
          align: "center",
          formatter: function (row) {
            return `<span>${row.canParticipateDepartmentList ? row.canParticipateDepartmentList : "-"}</span>`;
          },
        },
        {
          title: "可参与角色",
          key: "canParticipateRoleList",
          minWidth: 120,
          align: "center",
          formatter: function (row) {
            return `<span>${row.canParticipateRoleList ? row.canParticipateRoleList : "-"}</span>`;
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
                    this.editStoreActivity(params.row.id);
                  },
                },
              },
              "编辑门店活动配置"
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
      subapi._w.storeManage.getStoreActivityPageList(this.pageOpitons).then((res) => {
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
    //删除门店活动配置
    delQuestions(id) {
      this.$confirm("是否删除该门店活动配置, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          subapi._w.storeManage.deleteStoreActivity({ id }).then((res) => {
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

    //新增门店活动配置
    addStoreActivity() {
      this.isAdd = false;
      this.actParams = {
        id: "s"
      };
    },
    editStoreActivity(id) {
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
