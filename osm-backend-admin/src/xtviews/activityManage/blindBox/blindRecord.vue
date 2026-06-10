/**
  盲盒记录
 */
<template>
  <div class="roleManage_main">
    <xt-table-page
      class="xt_table_page"
      :columns="column"
      :data="datas"
      :total="total"
      tableTitle="盲盒记录"
      :route-data="routeData"
      :buttons-in-row="false"
      @on-change="getData"
    >
      <template slot="tableHeaderRight">
        <el-button type="primary" size="mini" @click="onExport"
          >盲盒记录导出</el-button
        >
      </template>
    </xt-table-page>
    <!-- 查看地址 -->
    <ViewAddress ref="viewAddressRef" />
    <!-- 核销 -->
    <WriteOff ref="writeOffRef" @on-success="getDatas"/>
  </div>
</template>

<script>
import subapi from "@/api/subapi";
import XtTablePage from "_c/XtTablePage/index";
import ViewAddress from "../components/viewAddress.vue";
import WriteOff from "@/xtviews/components/writeOff/index.vue"
import { exportData } from "@/utils/utils";
export default {
  components: { XtTablePage, ViewAddress,WriteOff },
  data() {
    return {
      total: 0,
      datas: [],
      routeData: { name: "activityManage_blindBox_blindRecord" },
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
          minWidth: 150,
        },
        {
          title: "奖品名称",
          key: "prizeName",
          align: "center",
          minWidth: 150,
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
        // {
        //   title: "抽奖人",
        //   key: "fans",
        //   align: "center",
        //   minWidth: 150,
        //   formatter: function (row) {
        //     return row.fans ? row.fans.nickName : "未知";
        //   },
        // },
        // {
        //   title: "抽奖人openid",
        //   key: "openid",
        //   align: "center",
        //   minWidth: 230,
        // },
        {
          title: "门店名称",
          key: "storeName",
          align: "center",
          minWidth: 150,
          formatter: function (row) {
            return row.storeName;
          },
        },
        {
          title: "操作",
          key: "handleBtn",
          width: 130,
          align: "center",
          render: (h, params) => {
            let btns = [];
            // let btn1 = h(
            //   "el-button",
            //   {
            //     props: {
            //       size: "mini",
            //       type: "text",
            //       disabled: params.row.giftType == 2 || params.row.giftType == 3 || params.row.isSend == 1,
            //     },
            //     on: {
            //       click: () => {
            //         this.$confirm("确定发送到货消息?", "提示", {
            //           confirmButtonText: "确定",
            //           cancelButtonText: "取消",
            //           type: "warning",
            //         })
            //           .then(() => {
            //             if (params.row.isSend == 1) return;
            //             this.sendArrivalMsg({
            //               recordIdList: [params.row.id],
            //               type: 2,
            //             });
            //           })
            //           .catch(() => {});
            //       },
            //     },
            //   },
            //   "发送到货消息"
            // );
            let btn1 = h(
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
                style: {
                  display:
                    params.row.isFillInAddress == 1 ? "inline-block" : "none",
                },
                props: {
                  size: "mini",
                  type: "text",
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
            btns = [btn1, btn3];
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
        this.pageOpitons.type = 5;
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
    getData(val) {
      if (val) {
        this.pageOpitons = val;
        this.pageOpitons.activityId = this.activityId;
        this.pageOpitons.type = 5;
        this.getDatas();
      }
    },
    // 发送到货消息
    sendArrivalMsg(obj) {
      subapi._w.giftManage.sendArrivalMsg(obj).then((res) => {
        if (res.err === 0) {
          if (res.data) {
            this.$message.success("发送成功!");
            this.getDatas();
          } else {
            this.$message.error("用户拒绝接收消息,发送失败!");
          }
        }
      });
    },
    onExport() {
      let obj = {
        activityId: this.pageOpitons.activityId,
        type: 5,
      };
      this.exportData(this, "activityManage", "exportAwarded", obj, "盲盒记录");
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
