<template>
  <div class="userTitle_main">
    <xt-table-page
      class="xt_table_page"
      :columns="columns"
      :data="datas"
      :total="total"
      tableTitle="BA分享转化率列表"
      :route-data="routeData"
      :buttons-in-row="false"
      :showPageSize="false"
      exportUrl="storeManage.exportActivityForwardRanking,BA分享转换率"
      @on-change="getData"
    >
    </xt-table-page>
  </div>
</template>

<script>
import subapi from "@/api/subapi";
import XtTablePage from "_c/XtTablePage/index";
export default {
  components: { XtTablePage },
  data() {
    return {
      total: 0,
      id: "",
      datas: [],
      routeData: { name: "storeManage_baShare_index" },
      vars: {},
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
    };
  },
  computed: {
    columns() {
      let arr = [
        {
          title: "昵称",
          key: "nickName",
          minWidth: 200,
          align: "center",
          searchable: true,
        },
        {
          title: "手机号",
          key: "phone",
          width: 160,
          align: "center",
          searchable: true,
        },
        {
          title: "OPENID",
          key: "openid",
          minWidth: 160,
          align: "center",
          searchable: true,
        },
        {
          title: "所属门店",
          key: "storeName",
          width: 160,
          align: "center",
          searchable: true,
        },
        {
          title: "分享次数",
          key: "shareCount",
          width: 160,
          sortable: true,
          align: "center",
        },
        {
          title: "拉新人数",
          key: "pullNewCount",
          width: 160,
          sortable: true,
          align: "center",
        },
        {
          title: "分享转换率",
          key: "shareConversionRate",
          width: 160,
          align: "center",
          
          formatter: function (row) {
            return row.shareConversionRate != 0
              ? row.shareConversionRate + "%"
              : row.shareConversionRate;
          },
        },
      ];
      return arr;
    },
  },
  created() {},
  methods: {
    //分页获取用户头衔列表
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);
      subapi._w.storeManage
        .getActivityForwardPageList(this.pageOpitons)
        .then((res) => {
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
  },
};
</script>
<style lang="scss" scoped>
.userTitle_main {
  padding: 14px 14px 0;
}
</style>
