<template>
  <div class="publishRecord_main">
    <el-dialog
      title="排行榜名单"
      :close-on-click-modal="false"
      :visible.sync="rankingDialog"
      width="800px"
    >
      <div style="text-align: right; margin-bottom: 10px">
        <el-button type="primary" size="mini" @click="onExport"
          >导出排行榜名单</el-button
        >
      </div>
      <!-- table表格 -->
      <xt-table
        :columns="column1"
        :data="datas"
        :total="total"
        :maxheight="500"
        :isShowPagination="true"
        @on-change="getData"
      >
      </xt-table>
    </el-dialog>
  </div>
</template>

<script>
var moment = require("moment");
import subapi from "@/api/subapi";
import XtTable from "_c/XtTable/index";
import { formatDateTime, exportData } from "@/utils/utils.js";
export default {
  props: {
    endTime: {
      type: String,
      default: "",
    },
  },
  data() {
    return {
      total: 0,
      datas: [],
      rankingDialog: false, //弹窗
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
      isShowAction: "",
    };
  },
  computed: {
    btnDisabled() {
      return moment(this.endTime).valueOf() > moment(new Date()).valueOf();
    },
    column1() {
      let arr = [
        {
          title: "用户昵称",
          key: "nickName",
          minWidth: 150,
          align: "center",
        },
        {
          title: "点赞数",
          key: "activityPraise",
          minWidth: 120,
          align: "center",
        },
        {
          title: "排名",
          key: "rankingValue",
          minWidth: 120,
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
                // style: {
                //   display: params.row.status == 1 ? "inline-block" : "none",
                // },
                props: {
                  type: "primary",
                  size: "mini",
                  disabled:
                    this.btnDisabled ||
                    params.row.sendAwarded == 1 ||
                    params.row.status == 2,
                },
                on: {
                  click: () => {
                    this.sendAward(params.row);
                  },
                },
              },
              "发奖"
            );
            // let btn2 = h(
            //   "el-button",
            //   {
            //     props: {
            //       size: "mini",
            //       type: "text",
            //       disabled: params.row.status == 2 || params.row.giftType != 1,
            //     },
            //     on: {
            //       click: () => {
            //         setAward(
            //           this,
            //           { id: params.row.id},
            //           () => {
            //             this.getDatas();
            //           }
            //         );
            //       },
            //     },
            //   },
            //   "核销"
            // );
            btns = [btn1];
            return h("div", btns);
          },
        },
      ];
      return arr;
    },
  },
  created() {},
  mounted() {},
  watch: {},
  methods: {
    openDialog(val) {
      this.pageOpitons.activityId = val.activityId;
      this.rankingDialog = true;
      this.getDatas();
    },
    //分页获取排行榜列表
    getDatas() {
      this.$store.commit("user/SET_MINITABLELOADING", true);
      subapi._w.activityManage
        .getRankingListByLimit(this.pageOpitons)
        .then((res) => {
          if (res.err === 0) {
            this.$store.commit("user/SET_MINITABLELOADING", false);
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
    },
    onExport() {
      let obj = {
        activityId: this.pageOpitons.activityId,
      };
      this.exportData(
        this,
        "activityManage",
        "exportRankingRecord",
        obj,
        "排行榜记录"
      );
    },
    sendAward(val) {
      let obj = {
        activityId: val.activityId,
        openid: val.userId,
        rankingValue: val.rankingValue,
      };
      this.$confirm("确定为该用户发放奖品 ?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          subapi._w.activityManage.sendAwarded(obj).then((res) => {
            if (res.err === 0) {
              this.$message.success(res.msg);
              this.getDatas();
            } else {
              this.$message.error(res.msg);
            }
          });
        })
        .catch(() => {});
    },
    formatDateTime,
    exportData,
  },
  components: {
    XtTable,
  },
};
</script>