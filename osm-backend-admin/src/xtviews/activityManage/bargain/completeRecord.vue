<template>
  <div class="roleManage_main">
    <!-- <div class="title">中奖记录列表</div> -->
    <xt-table-page
      class="xt_table_page"
      :columns="column"
      :data="datas"
      :total="total"
      tableTitle="砍价完成记录"
      :route-data="routeData"
      :buttons-in-row="false"
      @on-change="getData"
    >
      <template slot="tableHeaderRight">
        <el-button type="primary" size="mini" @click="onExport"
          >导出记录</el-button
        >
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
import WriteOff from "@/xtviews/components/writeOff/index.vue";
import ViewAddress from "../components/viewAddress.vue";
import { exportData } from "@/utils/utils";
export default {
  components: { XtTablePage, ViewAddress, WriteOff },
  data() {
    return {
      total: 0,
      datas: [],
      routeData: { name: "activityManage_bargain_completeRecord" },
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
      activityId: "",
    };
  },
  computed: {
    column() {
      let arr = [
        {
          title: "活动名称",
          key: "activityName",
          align: "center",
          minWidth: 160,
        },
        {
          title: "奖品名称",
          key: "prizeName",
          align: "center",
          width: 150,
        },
        {
          title: "奖品类型",
          key: "giftType",
          align: "center",
          width: 120,
          searchable: true,
          selectlist: [
            {
              value: 1,
              name: "实物",
            },
            {
              value: 2,
              name: "非实物",
            },
            {
              value: 3,
              name: "谢谢参与",
            },
          ],
          formatter: function (row) {
            if (row.giftType == 1) {
              return "实物";
            } else if (row.giftType == 2) {
              return "非实物";
            } else {
              return "谢谢参与";
            }
          },
        },
        {
          title: "昵称",
          key: "nickName",
          align: "center",
          minWidth: 150,
          searchable: true,
          formatter: function (row) {
            return row.fans ? row.fans.nickName : "未知";
          },
        },
        {
          title: "openid",
          key: "openid",
          align: "center",
          searchable: true,
          minWidth: 150,
        },
        {
          title: "门店名称",
          key: "storeName",
          align: "center",
          minWidth: 160,
          formatter: function (row) {
            return row.storeName;
          },
        },
        {
          title: "操作",
          key: "handleBtn",
          width: 200,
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
      this.activityId = this.$route.params.id;
      if (this.activityId !== "s") {
        this.pageOpitons.activityId = this.activityId;
        this.pageOpitons.type = 3;
      }
    },
    //分页获取奖品列表
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);
      subapi._w.activityManage
        .getAwardedRecordPageList(this.pageOpitons)
        .then((res) => {
          if (res.err === 0) {
            this.$store.commit("user/SET_TABLELOADING", false);
            this.datas = res.data.list;
            this.total = res.data.total;
          }
        });
    },
    onExport() {
      let obj = {
        activityId: this.pageOpitons.activityId,
        type: 3,
      };
      this.exportData(
        this,
        "activityManage",
        "exportAwarded",
        obj,
        "砍价完成记录"
      );
    },
    getData(val) {
      if (val) {
        this.pageOpitons = val;
        this.pageOpitons.activityId = this.activityId;
        this.pageOpitons.type = 3;
        this.getDatas();
      }
    },
    exportData,
  },
};
</script>
<style lang="scss" scoped>
.roleManage_main {
  padding: 14px 14px 0;
}
</style>
