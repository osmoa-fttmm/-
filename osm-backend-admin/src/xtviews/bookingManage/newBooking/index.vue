<template>
  <div class="todoList_main">
    <xt-table-page
      class="xt_table_page"
      :columns="columns"
      :data="datas"
      :total="total"
      tableTitle="申请列表"
      :route-data="routeData"
      :buttons-in-row="false"
      :showPageSize="false"
      @on-change="getData"
    >
      <template slot="tableHeaderRight">
        <div style="color:#F56C6C;font-weight:500">
          *新品名称:{{ prizeDetail.prizeName }} <span style="margin:0 10px;">总份数:{{
            prizeDetail.stockNum
          }}份</span> 已发奖:{{ prizeDetail.useStockNum }}份
        </div>
      </template>
    </xt-table-page>
    <!-- 查看地址 -->
    <ViewAddress ref="viewAddressRef" />
    <!-- 核销 -->
    <WriteOff ref="writeOffRef" @on-success="getDatas" />
  </div>
</template>

<script>
import subapi from "@/api/subapi";
import XtTablePage from "_c/XtTablePage/index";
import WriteOff from "@/xtviews/integralMall/exchangeRecord/writeOff.vue";
import { UserRole } from "@/utils/formatterConfig";
import ViewAddress from "@/xtviews/activityManage/components/viewAddress.vue";
import { formatDateTime, exportData, copyUsername } from "@/utils/utils.js";
export default {
  components: { XtTablePage, WriteOff, ViewAddress },
  data() {
    return {
      total: 0,
      id: "",
      datas: [],
      routeData: { name: "bookingManage_newBooking_index" },
      contributeDetailDialog: false, //投稿详情弹窗
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
      giftId: "",
      templateList: [],
      dialogTitle: "",
      prizeDetail: {},
      isShowFooter: false,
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
          searchable: true,
        },
        {
          title: "openid",
          key: "fansId",
          width: 160,
          align: "center",
          searchable: true,
        },
        {
          title: "手机号",
          key: "phone",
          width: 130,
          align: "center",
          searchable: true,
        },
        {
          title: "用户角色",
          key: "shoppingGuide",
          width: 130,
          align: "center",
          formatter: function (row) {
            return UserRole[row.shoppingGuide];
          },
        },
        {
          title: "核销门店",
          key: "storeName",
          width: 160,
          align: "center",
          searchable: true,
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
          title: "扣除珍珠币",
          key: "integral",
          width: 160,
          align: "center",
        },
        {
          title: "预约新品名",
          key: "giftName",
          width: 160,
          align: "center",
          searchable: true,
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
          searchable: true,
          selectlist: [
            { name: "待开奖", value: "0" },
            { name: "未中奖", value: "1" },
            { name: "已中奖", value: "2" },
          ],
          formatter: function (row) {
            return row.lotteryStatus == 0
              ? "待开奖"
              : row.lotteryStatus == 1
              ? "未中奖"
              : "已中奖";
          },
        },
        {
          title: "预约备注",
          key: "remark",
          width: 200,
          align: "center",
        },
        {
          title: "操作",
          key: "handleBtn",
          width: 120,
          align: "center",
          render: (h, params) => {
            let btns = [];
            let btn1 = h(
              "el-button",
              {
                props: {
                  size: "mini",
                  type: "text",
                  disabled: params.row.lotteryStatus == 2,
                },
                on: {
                  click: () => {
                    this.getAwardedNumber(
                      {
                        giftId: params.row.giftId,
                        stockNum: params.row.newOrderGoods.stockNum,
                      },
                      params.row.id
                    );
                  },
                },
              },
              "发奖"
            );
            let btn2 = h(
              "el-button",
              {
                props: {
                  size: "mini",
                  type: "text",
                  disabled: !(
                    params.row.exchangeStatus == 1 &&
                    params.row.lotteryStatus == 2
                  ),
                },
                on: {
                  click: () => {
                    this.$refs.writeOffRef.openDialog({ id: params.row.id });
                  },
                },
              },
              "核销"
            );
            let btn3 = h(
              "el-button",
              {
                props: {
                  size: "mini",
                  type: "text",
                  disabled: params.row.isFillInAddress == 1 ? false : true,
                },
                on: {
                  click: () => {
                    if (params.row.receivingMessage) {
                      this.$refs.viewAddressRef.openDialog(
                        params.row.receivingMessage
                      );
                    } else {
                      this.$message.warning("暂无地址信息!");
                    }
                  },
                },
              },
              "查看地址"
            );
            btns = [btn1, btn2, btn3];
            return h("div", btns);
          },
        },
      ];
      return arr;
    },
  },
  created() {
    this.giftId = this.$route.query.giftId;
    this.getDetailsNewOrderGoods();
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
        this.getDatas();
      }
    },
    getAwardedNumber(obj, id) {
      subapi._w.bookingManage
        .getAwardedNumber({ giftId: obj.giftId })
        .then((res) => {
          if (res.err === 0) {
            this.$confirm(
              `请确认是否发奖(新品总份数:${obj.stockNum},已发奖:${res.data}份)`,
              "提示",
              {
                confirmButtonText: "确定",
                cancelButtonText: "取消",
                type: "warning",
              }
            ).then(() => {
              this.setLotteryStatus(id);
            });
          }
        });
    },
    getDetailsNewOrderGoods() {
      subapi._w.bookingManage
        .getDetailsNewOrderGoods({ id: this.giftId })
        .then((res) => {
          if (res.err === 0) {
            this.prizeDetail = res.data;
          }
        });
    },
    setLotteryStatus(id) {
      subapi._w.bookingManage.setLotteryStatus({ id }).then((res) => {
        if (res.err === 0) {
          this.$message.success(res.msg);
          this.getDetailsNewOrderGoods();
          this.getDatas();
        } else {
          this.$message.error(res.msg);
        }
      });
    },
    exportData,
    copyUsername,
  },
};
</script>
<style lang="scss" scoped>
.todoList_main {
  padding: 14px 14px 0;
}
</style>
