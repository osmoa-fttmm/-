<template>
  <div class="todoList_main">
    <xt-table-page
      class="xt_table_page"
      :columns="columns"
      :data="datas"
      :total="total"
      tableTitle="中奖记录列表"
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
      routeData: { name: "bookingManage_newBooking_awardRecord" },
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
      giftId: "",
      dialogTitle: "",
    };
  },
  computed: {
    columns() {
      let arr = [
        {
          title: "昵称",
          key: "nickName",
          width: 200,
          align: "center",
        },
        {
          title: "openid",
          key: "fansId",
          width: 160,
          align: "center",
        },
        {
          title: "手机号",
          key: "phone",
          width: 130,
          align: "center",
        },
        {
          title: "核销门店",
          key: "storeName",
          width: 160,
          align: "center",
        },
        {
          title: "所属BA昵称",
          key: "baNickName",
          width: 160,
          align: "center",
        },
        {
          title: "所属BAopenid",
          key: "baOpenid",
          width: 160,
          align: "center",
        },
        {
          title: "预约新品名",
          key: "giftName",
          width: 160,
          align: "center",
        },
        {
          title: "申请时间",
          key: "createAt",
          width: 160,
          sortable: true,
          align: "center",
          searchable: false,
          formatter: function (row) {
            return formatDateTime(row.createAt);
          },
        },
        {
          title: "是否核销",
          key: "exchangeStatus",
          width: 100,
          align: "center",
          formatter: function (row) {
            return row.exchangeStatus == 1 ? "否" : "是";
          },
        },
        {
          title: "是否中奖",
          key: "lotteryStatus",
          width: 100,
          align: "center",
          formatter: function (row) {
            return row.lotteryStatus == 0
              ? "待开奖"
              : row.lotteryStatus == 1
              ? "未中奖"
              : "已中奖";
          },
        },
        {
          title: "中奖操作时间",
          key: "awardTime",
          width: 160,
          sortable: true,
          align: "center",
          searchable: false,
          formatter: function (row) {
            return formatDateTime(row.awardTime);
          },
        },
        {
          title: "预约备注",
          key: "remark",
          width: 200,
          align: "center",
        }
      ];
      return arr;
    },
  },
  created() {
    this.giftId = this.$route.query.giftId;
  },
  methods: {
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);
      subapi._w.giftManage.getExchangeList(this.pageOpitons).then((res) => {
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
        this.pageOpitons.type = 2;
        this.pageOpitons.giftId = this.giftId;
        this.pageOpitons.lotteryStatus = 2;
        this.getDatas();
      }
    },
  },
};
</script>
<style lang="scss" scoped>
.todoList_main {
  padding: 14px 14px 0;
}
</style>
