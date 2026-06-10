/**
 * 日常签到记录配置
 */
<template>
  <div class="userTag_main">
    <div class="title">日常签到记录管理</div>
    <xt-table-page
      class="xt_table_page"
      :columns="columns"
      :data="datas"
      :total="total"
      tableTitle="日常签到记录列表"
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
  components: { XtTablePage },
  data() {
    return {
      total: 0,
      id: "",
      datas: [],
      routeData: { name: "train_everydaySignInConfig_index" },
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
      loading: false,
    };
    
  },
  computed: {
    columns() {
      let arr = [
        {
          title: "签到人openid",
          key: "openid",
          minWidth: 180,
          align: "center",
          searchable: true,
          formatter: function (row) {
            return `<span>${row.openid ? row.openid : "-"}</span>`;
          },
        },
        {
          title: "签到人手机号",
          key: "phone",
          minWidth: 180,
          align: "center",
          searchable: true,
          formatter: function (row) {
            return `<span>${row.phone ? row.phone : "-"}</span>`;
          },
        },
        {
          title: "签到时间",
          key: "signInTime",
          minWidth: 180,
          align: "center",
          formatter: function (row) {
            return formatDateTime(row.signInTime);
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
      subapi._w.trainManage.getDailySignInPageList(this.pageOpitons).then((res) => {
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

    //新增日常签到记录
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
