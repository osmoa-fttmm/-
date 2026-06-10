<template>
  <div class="todoList_main">
    <xt-table-page
      class="xt_table_page"
      :columns="columns"
      :data="datas"
      :total="total"
      tableTitle="申请列表"
      tableTitleTips=""
      :route-data="routeData"
      :buttons-in-row="false"
      :showPageSize="false"
      @on-change="getData"
    >
    </xt-table-page>
    <!-- 查看地址 -->
    <ViewAddress ref="viewAddressRef" />
  </div>
</template>

<script>
import subapi from "@/api/subapi";
import XtTablePage from "_c/XtTablePage/index";
import ViewAddress from "@/xtviews/activityManage/components/viewAddress.vue";
import { UserRole } from "@/utils/formatterConfig";
import {
  formatDateTime,
  exportData,
  copyUsername,
  setAward,
} from "@/utils/utils.js";
export default {
  components: { XtTablePage, ViewAddress },
  data() {
    return {
      total: 0,
      giftId: "",
      datas: [],
      routeData: { name: "bookingManage_careBooking_index" },
      contributeDetailDialog: false, //投稿详情弹窗
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
      dialogTitle: "",
      isShowFooter: false,
      templateList: [],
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
        },
        {
          title: "手机号",
          key: "phone",
          width: 160,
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
          key: "consumeIntegral",
          width: 160,
          align: "center",
          formatter: function (row) {
            return row.nursingOrderDeploy.consumeIntegral;
          },
        },
        {
          title: "护理名",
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
          title: "预约到店时间",
          key: "bookingDate",
          width: 180,
          sortable: true,
          align: "center",
          searchable: false,
          formatter: function (row) {
            return row.bookingDate + " " + row.bookingTimeSlot;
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
            let btn2 = h(
              "el-button",
              {
                props: {
                  size: "mini",
                  type: "text",
                  disabled: params.row.exchangeStatus == 2,
                },
                on: {
                  click: () => {
                    setAward(this, { id: params.row.id }, () => {
                      this.getDatas();
                    });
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
            btns = [btn2];
            return h("div", btns);
          },
        },
      ];
      return arr;
    },
    shareOptions() {
      let obj = {
        width: 500,
        title: "页面分享配置",
        direction: "rtl",
        modal: true,
        labelPosition: "top",
        fieldList: [
          {
            title: "护理预约海报标题",
            fieldType: "input",
            key: "integralExchangePosterTitle",
            defaults: "",
          },
          {
            title: "护理预约海报图(尺寸:520*572,注:572为最高高度,可减小)",
            fieldType: "pic",
            key: "integralExchangePosterPicture",
            defaults: "",
            picOptions: {
              action: this.$baseUrl + "core/sys/upload",
            },
          },
          {
            title: "护理预约分享标题",
            fieldType: "input",
            key: "integralExchangeShareTitle",
            defaults: "",
          },
          {
            title: "护理预约分享图(尺寸660*528)",
            fieldType: "pic",
            key: "integralExchangerSharePicture",
            defaults: "",
            picOptions: {
              action: this.$baseUrl + "core/sys/upload",
            },
          },
          {
            title: "***",
            fieldType: "hidden",
            key: "type",
            defaults: 3,
          },
        ],
        //校验字段
        fieldRules: {
          integralExchangePosterTitle: [
            { required: true, message: "请输入护理预约海报标题" },
          ],
          integralExchangeShareTitle: [
            { required: true, message: "请输入护理预约分享标题" },
          ],
          integralExchangerSharePicture: [
            { required: true, message: "请选择护理预约分享图" },
          ],
          integralExchangePosterPicture: [
            { required: true, message: "请选择护理预约海报图" },
          ],
        },
        menuApi: "integralManage",
        submitFun: "addOrUpIntegralExchangeShare", //提交接口
        detailFun: "getDetailIntegralExchangeShare", //详情接口
      };
      return obj;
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
        this.pageOpitons.type = 3;
        this.pageOpitons.giftId = this.giftId;
        this.getDatas();
      }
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
