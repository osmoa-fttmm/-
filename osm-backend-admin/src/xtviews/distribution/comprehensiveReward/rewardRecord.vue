<template>
  <div class="roleManage_main">
    <xt-table-page
      class="xt_table_page"
      :columns="column"
      :data="datas"
      :total="total"
      tableTitle="完成裂变记录列表"
      :route-data="routeData"
      :buttons-in-row="false"
      @on-change="getData"
    >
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
import WriteOff from "@/xtviews/components/writeOff/index.vue";
import ViewAddress from "@/xtviews/activityManage/components/viewAddress.vue";
import { formatDateTime } from "@/utils/utils";
import { UserRole } from "@/utils/formatterConfig";

export default {
  components: { XtTablePage,WriteOff,ViewAddress },
  data() {
    return {
      total: 0,
      datas: [],
      routeData: { name: "distribution_comprehensiveReward_rewardRecord" },
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
      id: "",
    };
  },
  computed: {
    column() {
      let arr = [
        {
          title: "用户昵称",
          key: "nickName",
          align: "center",
          minWidth: 200,
        },
        {
          title: "用户OPENID",
          key: "openid",
          align: "center",
          width: 150,
        },
        {
          title: "用户手机号",
          key: "phone",
          align: "center",
          width: 150,
        },
        {
          title: "用户所属门店",
          key: "storeName",
          align: "center",
          width: 150,
        },
        {
          title: "用户角色",
          key: "shoppingGuide",
          align: "center",
          width: 150,
          formatter: function (row) {
            return row.shoppingGuide ? UserRole[row.shoppingGuide] : "";
          },
        },
        {
          title: "下属一级用户/人数",
          key: "oneLevelCount",
          align: "center",
          width: 150,
        },
        {
          title: "下属二级用户/人数",
          key: "twoLevelCount",
          align: "center",
          width: 150,
        },
        {
          title: "总计",
          key: "totalCount",
          align: "center",
          width: 150,
        },
        {
          title: "奖励方式",
          key: "giftType",
          align: "center",
          width: 120,
          formatter: function (row) {
            if (row.giftType == 1) {
              return "实物";
            } else if (row.giftType == 2) {
              return "珍珠币";
            }
          },
        },
        {
          title: "奖励名称",
          key: "prizeName",
          align: "center",
          width: 150,
        },
        {
          title: "奖励时间",
          key: "createAt",
          align: "center",
          width: 160,
          formatter: function (row) {
            return formatDateTime(row.createAt);
          },
        },
        {
          title: "是否核销",
          key: "status",
          align: "center",
          width: 100,
          formatter: function (row) {
            if (row.status == 1) {
              return "否";
            } else if (row.status == 2) {
              return "是";
            }
          },
        },
         {
          title: "操作",
          key: "handleBtn",
          width: 150,
          align: "center",
          render: (h, params) => {
            let btns = [];
            let btn2 = h(
              "el-button",
              {
                props: {
                  size: "mini",
                  type: "text",
                  disabled: params.row.status == 2 || params.row.giftType != 1,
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
                  disabled:params.row.isFillInAddress == 1?false:true,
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
            btns = [ btn2,btn3];
            return h("div", btns);
          },
        },
      ];
      return arr;
    },
  },
  created() {
    this.init();
  },
  methods: {
    init() {
      this.id = this.$route.params.id;
      if (this.id !== "s") {
        this.pageOpitons.activityId = this.id;
      }
    },
    //分页获取奖品列表
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);
      subapi._w.distributionManage
        .getDistributionAwardedPageList(this.pageOpitons)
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
        this.pageOpitons.activityId = this.id;
        this.getDatas();
      }
    },
    formatDateTime,
  },
};
</script>
<style lang="scss" scoped>
.roleManage_main {
  padding: 14px 14px 0;
}
</style>
