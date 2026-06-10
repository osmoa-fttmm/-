/**
 * 门店活动扫码记录管理
 */
<template>
  <div class="userTag_main">
    <div class="title">门店活动扫码记录管理</div>
    <xt-table-page class="xt_table_page" 
      :columns="columns" 
      :data="datas" 
      :total="total" 
      tableTitle="门店活动扫码记录列表"
      :route-data="routeData" 
      :buttons-in-row="false" 
      :showPageSize="false" 
      @on-change="getData"
     >
    </xt-table-page>
  </div>
</template>

<script>
import subapi from "@/api/subapi";
import XtTablePage from "_c/XtTablePage/index";
import { formatDateTime } from "@/utils/utils.js";
export default {
  components: {
    XtTablePage,
  },
  data() {
    return {
      total: 0,
      datas: [],
      routeData: { 
        name: "activityManage_storeActivity_record_index" 
      },
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
      actParams: {
        id: "",
      },
    };
  },
  computed: {
    columns() {
      let arr = [
        {
          title: "BA手机号",
          key: "phone",
          searchable: true,
          minWidth: 180,
          align: "center",
        },
        {
          title: "门店名称",
          key: "currentSortName",
          minWidth: 180,
          align: "center",
        },
        {
          title: "BA角色",
          key: "currentRoleName",
          minWidth: 180,
          align: "center",
        },
        {
          title: "活动名称",
          key: "storeActivityTitle",
          searchable: true,
          minWidth: 180,
          align: "center",
        },
        {
          title: "扫码用户openid",
          key: "scanOpenid",
          searchable: true,
          minWidth: 180,
          align: "center",
        },

        {
          title: "扫码时间",
          key: "createAt",
          minWidth: 120,
          align: "center",
          formatter: function (row) {
            return `<span>${row.createAt ? formatDateTime(row.createAt) : "-"}</span>`;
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
      subapi._w.storeManage.getStoreActivityLogPageList(this.pageOpitons).then((res) => {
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
