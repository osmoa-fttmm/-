/**
 * 省份角色与代理商配置
 */
<template>
  <div class="userTag_main" v-if="isAdd && isDetail && isEdit && isCourseDetail ">
    <div class="title">省份角色与代理商关联清单</div>
    <xt-table-page class="xt_table_page" :columns="columns" :data="datas" :total="total" tableTitle="公告列表" :route-data="routeData" :buttons-in-row="false" :showPageSize="false" @on-change="getData"
     >
      <template slot="tableHeaderRight">
        <el-button size="mini" type="primary" icon="el-icon-circle-plus" @click="AddNotices">新增关联</el-button>
      </template>
    </xt-table-page>
  </div>
  <AddNotice :actParams="actParams" @closeForm="isAdd = true" v-else-if="!isAdd" />
  <DetailNotice :actParams="actParams" @closeForm="isDetail = true" v-else-if="!isDetail" />
  <EditNotice :actParams="actParams" @closeForm="isEdit = true" v-else-if="!isEdit" />
 
</template>

<script>
import subapi from "@/api/subapi";
import XtTablePage from "_c/XtTablePage/index";
import { formatDateTime } from "@/utils/utils.js";
import AddNotice from "./addNotice.vue";
import DetailNotice from "./detailNotice.vue";
import EditNotice from "./editNotice.vue";
export default {
  components: {
    XtTablePage,
    AddNotice,
    DetailNotice,
    EditNotice,
    
  },
  data() {
    return {
      total: 0,
      id: "",
      datas: [],
      loadingUrlShort: false,
      autoReplyList: {},
      isShowFooter: false,
      routeData: { name: "storeManage_userstoreroleAgentsConfig_index" },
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
          title: "角色类型",
          key: "roleId",
          width: 180,
          align: "center",
          searchable: true,
          selectlist: [
            { name: "百货-区域培训经理", value: "D1" },
            { name: "百货-省区经理", value: "D2" },
            { name: "CS-区域培训经理", value: "D3" },
            { name: "CS-省区经理", value: "D4" },
            { name: "CS-代理商品牌经理", value: "D5" },
          ],
          formatter: function (row) {
            return `<span class="el-tag el-tag--medium ${
              row.roleId == "D3" || row.roleId == "D4" || row.roleId == "D5" ? "el-tag--success" : "el-tag--warning"
            }">${row.roleId == "D1" ? "百货-区域培训经理" : row.roleId == "D2" ? "百货-省区经理" : row.roleId == "D3" ? "CS-区域培训经理" : row.roleId == "D4" ? "CS-省区经理" : row.roleId == "D5" ? "CS-代理商品牌经理" : "未知角色，联系管理员"}</span>`;
          },
        },

        {
          title: "手机号",
          key: "phone",
          minWidth: 180,
          align: "center",
          formatter: function (row) {
            return `<span>${
              row.phone ? row.phone : "-"
            }</span>`;
          },
        },
        {
          title: "当前所属省份",
          key: "storeSortName",
          minWidth: 180,
          align: "center",
          searchable: true,
          formatter: function (row) {
            return `<span>${row.storeSortName ? row.storeSortName : "-"}</span>`;
          },
        },
        {
          title: "关联代理商",
          key: "subStoreSortName",
          minWidth: 180,
          align: "center",
          searchable: true,
          formatter: function (row) {
            return `<span>${row.subStoreSortName ? row.subStoreSortName : "-"}</span>`;
          },
        },
        {
          title: "是否启用",
          key: "enable",
          width: 120,
          align: "center",
          searchable: true,
          selectlist: [
            { name: "启用", value: 1 },
            { name: "关闭", value: 2 },
          ],
          formatter: function (row) {
            return `<span class="el-tag el-tag--medium ${
              row.enable == 1 ? "el-tag--success" : "el-tag--info"
            }">${row.enable == 1 ? "启用" : "关闭"}</span>`;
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
              "编辑关联"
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
              "删除关联"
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
      subapi._w.storeManage.getUserStoreroleAgentsPageList(this.pageOpitons).then((res) => {
        if (res.err === 0) {
          this.$store.commit("user/SET_TABLELOADING", false);
          this.datas = res.data.list;
          this.datas.forEach((ele) => {
            ele.storeSortName = ele.storeSort && ele.storeSort.sortName ? ele.storeSort.sortName : '';
            ele.subStoreSortName = ele.subStoreSort && ele.subStoreSort.sortName ? ele.subStoreSort.sortName : '';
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
      this.$confirm("是否删除该关联关系, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          subapi._w.storeManage.deleteUserStoreroleAgent({ id }).then((res) => {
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
