/**
  积分记录
 */
<template>
  <div class="integralManage_main">
    <div class="title">积分记录</div>
    <xt-table-page
      class="xt_table_page"
      ref="tableRef"
      :columns="columns"
      :data="datas"
      :total="total"
      tableTitle="积分记录"
      tableTitleTips="*小程序用户获得/消耗积分的记录日志"
      :route-data="routeData"
      :buttons-in-row="false"
      :showPageSize="false"
      exportUrl="integralManage.exportIntegral,积分记录"
      @on-change="getData"
    >
    </xt-table-page>
  </div>
</template>

<script>
import subapi from "@/api/subapi";
import mrzzapi from "@/api/mrzzapi";
import XtTablePage from "_c/XtTablePage/index";
import { formatDateTime } from "@/utils/utils.js";
import { IntegralType } from "@/utils/formatterConfig.js";
export default {
  name: "integral_record",
  components: { XtTablePage },
  data() {
    return {
      total: 0,
      id: "",
      datas: [],
      routeData: { name: "integral_integralRecord_index" },
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
      integralList:[],
      integralStatus: "", //积分来源
    };
  },
  computed: {
    columns() {
      let arr = [
        {
          title: "用户昵称",
          key: "nickName",
          align: "center",
          minWidth: 160,
          searchable: true,
          formatter: function (row) {
            return row.nickName ? decodeURIComponent(row.nickName) : "未知";
          },
        },
        {
          title: "OPENID",
          key: "userId",
          width: 150,
          align: "center",
        },
        {
          title: "门店名称",
          key: "storeName",
          minWidth: 150,
          align: "center",
          searchable: true,
          formatter: function (row) {
            return row.storeName ? row.storeName : "暂无";
          },
        },
        {
          title: "门店ID",
          key: "storeId",
          width: 120,
          searchable: true,
          align: "center",
          formatter: function (row) {
            return row.storeId ? row.storeId : "暂无";
          },
        },
        
        {
          title: "RFM人群标签",
          key: "rfmTagName",
          width: 150,
          align: "center",
          formatter: function (row) {
            return row.rfmTagName ? row.rfmTagName : "暂无";
          },
        },
        {
          title: "来源",
          key: "integralType",
          width: 130,
          align: "center",
          searchable: true,
          selectlist:this.integralList,
          formatter: function (row) {
            return IntegralType[row.integralType];
          },
        },
        {
          title: "获得积分",
          key: "score",
          width: 120,
          sortable: true,
          align: "center",
        },
        {
          title: "当前积分",
          key: "currentIntegral",
          width: 120,
          sortable: true,
          align: "center",
        },
        {
          title: "累计获得积分",
          key: "accumulatedIntegral",
          width: 140,
          sortable: true,
          align: "center",
        },
        {
          title: "累计消耗积分",
          key: "accumulatedConsumeIntegral",
          width: 140,
          sortable: true,
          align: "center",
          formatter: function (row) {
            return row.accumulatedConsumeIntegral
              ? row.accumulatedConsumeIntegral
              : 0;
          },
        },
        {
          title: "记录时间",
          key: "createAt",
          minWidth: 160,
          sortable: true,
          searchable: true,
          align: "center",
          searchtype: "dateTimeRange",
          formatter: function (row) {
            return formatDateTime(row.createAt);
          },
        },
        {
          title: "手机号",
          key: "phone",
          width: 120,
          sortable: false,
          searchable: true,
          align: "center",
          formatter: function (row) {
            return row.phone ? row.phone : "暂无";
          },
        },
      ];
      return arr;
    },
    // //积分来源
    // integralSource() {
    //   let arr = [];
    //   for (let key in IntegralType) {
    //     arr.push({
    //       label: IntegralType[key],
    //       value: key,
    //     });
    //   }
    //   return arr;
    // },
  },
  created() {
    this.integralSource();
  },
  methods: {
    //分页获取积分记录列表
    getDatas() {
      // if (!this.integralStatus) delete this.pageOpitons.integralType;
      this.$store.commit("user/SET_TABLELOADING", true);
      mrzzapi._z.integralManage
        .getIntegralRecord(this.pageOpitons)
        .then((res) => {
          if (res.code === 200) {
            this.datas = res.data.list;
            this.total = res.data.total;
          }
        }).catch(() => {
          this.$message.error("获取积分记录失败");
        }).finally(() => {
          this.$store.commit("user/SET_TABLELOADING", false);
        });
    },
    getData(val) {
      if (val) {
        this.pageOpitons = val;
        // this.pageOpitons.integralType = this.integralStatus;
        this.getDatas();
      }
    },
    //积分来源
    integralSource() {
      let arr = [];
      for (let key in IntegralType) {
        arr.push({
          name: IntegralType[key],
          value: key,
        });
      }
      this.integralList = arr;
    },
    // 积分来源筛选
    // sourceChange() {
    //   this.pageOpitons.currpage = 1;
    //   this.pageOpitons.pagesize = 10;
    //   this.pageOpitons.integralType = this.integralStatus;
    //   this.$refs.tableRef.resetPage();
    //   this.getDatas();
    // },
  },
};
</script>
<style lang="scss" scoped>
.integralManage_main {
  padding: 0 14px;
}
</style>
