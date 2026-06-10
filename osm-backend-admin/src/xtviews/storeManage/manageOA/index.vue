/**
 * 公告配置
 */
<template>
  <div class="userTag_main" v-if="isDetail">
    <div class="title">审批流程管理</div>
    <xt-table-page class="xt_table_page" :columns="columns" :data="datas" :total="total" tableTitle="审批流程列表" :route-data="routeData" :buttons-in-row="false" :showPageSize="false" @on-change="getData">
    </xt-table-page>
  </div>
  <DetailNotice :actParams="actParams" @closeForm="isDetail = true" v-else-if="!isDetail" />
</template>

<script>
import subapi from "@/api/subapi";
import XtTablePage from "_c/XtTablePage/index";
import { formatDateTime } from "@/utils/utils.js";
import DetailNotice from "./detailNotice.vue";
export default {
  components: {
    XtTablePage,
    DetailNotice
  },
  data() {
    return {
      total: 0,
      id: "",
      datas: [],
      loadingUrlShort: false,
      autoReplyList: {},
      isShowFooter: false,
      routeData: { name: "storeManage_manageOA" },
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
      typeTextList: {
        '1': "门店人员新增",
        '2': "代理商人员新增",
        '3': "门店新增",
        '4': "组织架构新增",
        '5': "品牌职能人员新增",
      },
    };
  },
  computed: {
    columns() {
      let arr = [
        {
          title: "流程",
          key: "name",
          minWidth: 180,
          align: "center",
          link: true,          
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
          searchable: true,
          selectlist: [
            { name: "门店人员新增", value: "1" },
            { name: "代理商人员新增", value: "2" },
            { name: "门店新增", value: "3" },
            { name: "组织架构新增", value: "4" },
            { name: "品牌职能人员新增", value: "5" },
          ],
          formatter: function (row) {
            return `<span class="el-tag el-tag--medium ${
              row.type == "1" ? "el-tag--success" 
              : row.type == "2" ? "el-tag--warning" 
              : row.type == "3" ? "el-tag--info" 
              : row.type == "4" ? "el-tag--danger" 
              : "" 
            }">${
                row.type == "1" ? "门店人员新增" 
              : row.type == "2" ? "代理商人员新增" 
              : row.type == "3" ? "门店新增" 
              : row.type == "4" ? "组织架构新增" 
              : "品牌职能人员新增" 
            }</span>`;
          },
        },
        {
          title: "流程编号",
          key: "oaCode",
          minWidth: 180,
          align: "center",
          searchable: true,
          formatter: function (row) {
            return `<span>${
              row.oaCode ? row.oaCode : "-"
            }</span>`;
          },
        },
        {
          title: "类型",
          key: "oaStatus",
          width: 120,
          align: "center",
          searchable: true,
          selectlist: [
            { name: "代理商审核", value: "2" },
            { name: "品牌审核", value: "3" },
            { name: "审核通过", value: "4" },
            { name: "审核不通过", value: "5" },
            { name: "渠道管理员审核", value: "6" },
            { name: "退回申请者", value: "7" },
          ],
          formatter: function (row) {
            return `<span class="el-tag el-tag--medium ${
              row.oaStatus == "4" ? "el-tag--success" 
              : row.oaStatus == "7" ? "el-tag--warning" 
              : row.oaStatus == "5" ? "el-tag--danger" 
              : "el-tag--info" 
            }">${
              row.oaStatus == "2" ? "代理商审核" 
              : row.oaStatus == "3" ? "品牌审核" 
              : row.oaStatus == "4" ? "审核通过" 
              : row.oaStatus == "5" ? "审核不通过" 
              : row.oaStatus == "6" ? "渠道管理员审核" 
              : "退回申请者" 
            }</span>`;
          },
        },
        {
          title: "发起申请人",
          key: "phone",
          minWidth: 180,
          align: "center",
          searchable: true,
          formatter: function (row) {
            return `<span>${
              row.phone ? row.phone : "-"
            }</span>`;
          },
        },
        {
          title: "当前待处理人",
          key: "handlePhone",
          minWidth: 180,
          align: "center",
          searchable: true,
          formatter: function (row) {
            return `<span>${
              row.handlePhone ? row.handlePhone : "-"
            }</span>`;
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
          title: "更新时间",
          key: "updateAt",
          minWidth: 180,
          align: "center",
          formatter: function (row) {
            return formatDateTime(row.updateAt);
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
      subapi._w.storeManage.getMaOaPageList(this.pageOpitons).then((res) => {
        if (res.err === 0) {
          this.$store.commit("user/SET_TABLELOADING", false);
          this.datas = res.data.list;
          this.datas.forEach((item) => {
            item.name =
              this.typeTextList[item.type] +
              "-" +
              item.phone +
              "-" +
              formatDateTime(item.createAt);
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
