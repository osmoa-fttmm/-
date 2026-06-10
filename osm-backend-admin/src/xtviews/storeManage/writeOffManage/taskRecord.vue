<template>
  <div class="roleManage_main">
    <div class="title">奖励记录列表</div>
    <el-card class="cardbox cardbox2">
      <xt-table
        ref="tableRef"
        :columns="column"
        :total="total"
        :data="datas"
        :isShowPagination="true"
        @on-change="getData"
      >
      </xt-table>
      <!-- 查看地址 -->
      <ViewAddress ref="viewAddressRef" />
    </el-card>
  </div>
</template>

<script>
import subapi from "@/api/subapi";
import XtTable from "_c/XtTable/index";
import ViewAddress from "@/xtviews/activityManage/components/viewAddress.vue";
import { TaskType } from "@/utils/formatterConfig";
import { formatDateTime } from "@/utils/utils.js";


export default {
  components: { XtTable, ViewAddress },
  data() {
    return {
      total: 0,
      datas: [],
      routeData: { name: "storeManage_writeOffManage_taskRecord" },
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
        taskId: "",
      },
      isShowFooter: false,
    };
  },
  computed: {
    column() {
      let arr = [
        {
          title: "任务类型",
          key: "type",
          minWidth: 140,
          align: "center",
          formatter: function (row) {
            return row.type == 1 ? "拉新" : row.type == 2 ? "核销" : "活动分享";
          },
        },
         {
          title: "BA昵称",
          key: "nickName",
          align: "center",
          minWidth: 150,
        },
        {
          title: "BA手机号",
          key: "phone",
          align: "center",
          minWidth: 170,
        },
        {
          title: "BA所属门店",
          key: "storeName",
          align: "center",
          minWidth: 170,
        },
        {
          title: "完成层级",
          key: "completionLevel",
          align: "center",
          width: 150,
        },
        {
          title: "完成人数",
          key: "numberOfPeople",
          align: "center",
          width: 130,
        },
        {
          title: "完成奖励珍珠币值",
          key: "integral",
          align: "center",
          minWidth: 170,
        },
        {
          title: "是否展示过弹框提示",
          key: "isShow",
          width: 180,
          align: "center",
          formatter: function (row) {
            return row.isShow == 1 ? "未展示" : "已展示";
          },
        },
        
        
        // {
        //   title: "操作",
        //   key: "handleBtn",
        //   width: 120,
        //   align: "center",
        //   render: (h, params) => {
        //     let btns = [];
        //     let btn2 = h(
        //       "el-button",
        //       {
        //         props: {
        //           size: "mini",
        //           type: "text",
        //           disabled: params.row.status == 2 || params.row.giftType != 1,
        //         },
        //         on: {
        //           click: () => {
        //             setAward(this, { id: params.row.id }, () => {
        //               this.getDatas();
        //             });
        //           },
        //         },
        //       },
        //       "核销"
        //     );
        //     let btn3 = h(
        //       "el-button",
        //       {
        //         // style: {
        //         //   display:
        //         //     params.row.isFillInAddress == 1 ? "inline-block" : "none",
        //         // },
        //         props: {
        //           size: "mini",
        //           type: "text",
        //           disabled:params.row.isFillInAddress == 1?false:true
        //         },
        //         on: {
        //           click: () => {
        //             if (params.row.receivingMessage) {
        //               this.$refs.viewAddressRef.openDialog(
        //                 params.row.receivingMessage
        //               );
        //             } else {
        //               this.$message.warning("暂无地址信息!");
        //             }
        //           },
        //         },
        //       },
        //       "查看地址"
        //     );
        //     btns = [btn3];
        //     return h("div", btns);
        //   },
        // },
      ];
      return arr;
    },
  },
  created() {
    this.init();
  },
  methods: {
    init() {
      this.pageOpitons.rewardId = this.$route.params.id;
      if (this.pageOpitons.rewardId !== "s") {
        this.getDatas();
      }
    },
    //分页获取奖品列表
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);
      subapi._w.storeManage.getBaComplete(this.pageOpitons).then((res) => {
        if (res.err === 0) {
          this.$store.commit("user/SET_TABLELOADING", false);
          this.datas = res.data.list;
          this.total = res.data.total;
        }
      });
    },
    getData(val) {
      if (val) {
        Object.assign(this.pageOpitons, val);
        this.getDatas();
      }
    }
  },
};
</script>
<style lang="scss" scoped>
.roleManage_main {
  padding: 0 14px;
}
</style>
