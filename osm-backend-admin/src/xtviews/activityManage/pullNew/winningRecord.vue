<template>
  <div class="roleManage_main">
    <div class="title">拉新完成记录列表</div>
    <el-card class="cardbox cardbox2">
      <div style="margin: 20px auto 15px; text-align: right">
        <!-- <el-select
          class="approveBox"
          size="mini"
          style="width: 150px; margin-right: 5px"
          clearable
          v-model="pageOpitons.giftType"
          @change="changeType"
          placeholder="奖品类型"
        >
          <el-option
            v-for="ele in giftOptions"
            :key="ele.value"
            :label="ele.label"
            :value="ele.value"
          >
          </el-option>
        </el-select> -->
        <el-button type="primary" size="mini" @click="onExport"
          >拉新完成记录导出</el-button
        >
      </div>
      <xt-table
        ref="tableRef"
        :columns="column"
        :total="total"
        :data="datas"
        :isShowPagination="true"
        @on-change="getData"
      >
      </xt-table>
      <!-- 发送消息 -->
      <SendMessage
        ref="sendMsgRef"
        :drawDialogOptions="drawDialogOptions"
        :isShowFooter="isShowFooter"
        @on-success="getDatas"
      />
      <!-- 查看地址 -->
      <ViewAddress ref="viewAddressRef" />
      <!-- 核销 -->
      <WriteOff ref="writeOffRef" @on-success="getDatas" />
    </el-card>
  </div>
</template>

<script>
import subapi from "@/api/subapi";
import XtTable from "_c/XtTable/index";
import SendMessage from "./sendMsg.vue";
import ViewAddress from "../components/viewAddress.vue";
import WriteOff from "@/xtviews/components/writeOff/index.vue"
import { exportData } from "@/utils/utils";
export default {
  components: { XtTable, SendMessage, ViewAddress,WriteOff },
  data() {
    return {
      total: 0,
      datas: [],
      userId: "",
      routeData: { name: "activityManage_pullNew_winningRecord" },
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
        activityId: "",
      },
      isShowFooter: false,
      giftOptions: [
        {
          value: 1,
          label: "实物",
        },
        {
          value: 2,
          label: "非实物",
        },
        {
          value: 3,
          label: "谢谢参与",
        },
      ],
      ruleOptions: [
        {
          value: 1,
          label: "已启用",
        },
        {
          value: 2,
          label: "未启用",
        },
      ],
      enabled: "", //启用状态
    };
  },
  computed: {
    column() {
      let arr = [
        {
          title: "活动名称",
          key: "activityName",
          align: "center",
          minWidth: 200,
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
          minWidth: 120,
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
          title: "拉新人",
          key: "fans",
          align: "center",
          minWidth: 150,
          formatter: function (row) {
            return row.fans ? row.fans.nickName : "未知";
          },
        },
        {
          title: "门店名称",
          key: "storeName",
          align: "center",
          minWidth: 200,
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
            let btn1 = h(
              "el-button",
              {
                props: {
                  size: "mini",
                  type: "text",
                  disabled:
                    params.row.giftType == 2 || params.row.giftType == 3,
                },
                on: {
                  click: () => {
                    this.isShowFooter = false;
                    this.$nextTick(() => {
                      this.$refs.sendMsgRef.openDialog({
                        userId: params.row.openid,
                        userType: "3",
                      });
                    });
                  },
                },
              },
              "发送到货通知"
            );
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
            btns = [btn1, btn2, btn3];
            return h("div", btns);
          },
        },
      ];
      return arr;
    },
    // 弹窗表单配置
    drawDialogOptions() {
      return {
        width: "40",
        title: "到货通知",
        direction: "rtl",
        modal: true,
        labelPosition: "top",
        fieldList: [
          {
            title: "标题",
            fieldType: "input",
            key: "infoName",
            defaults: "",
          },
          {
            title: "正文",
            fieldType: "textarea",
            key: "infoContent",
            defaults: "",
          },
        ],
        //校验字段
        fieldRules: {
          infoName: [{ required: true, message: "请输入标题" }],
          infoContent: [{ required: true, message: "请输入正文" }],
        },
        menuApi: "giftManage",
        submitFun: "addInfoExchangeGifts", //发送消息通知
      };
    },
  },
  created() {
    this.init();
  },
  methods: {
    init() {
      this.pageOpitons.activityId = this.$route.params.id;
      if (this.pageOpitons.activityId !== "s") {
        this.getDatas();
      }
    },
    //分页获取奖品列表
    getDatas() {
      this.$store.commit("user/SET_MINITABLELOADING", true);
      subapi._w.activityManage
        .getAwardedRecordPageList(this.pageOpitons)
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
    changeType() {
      this.pageOpitons.currpage = 1;
      this.pageOpitons.pagesize = 10;
      this.$refs.tableRef.resetPage();
      this.getDatas();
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
        type: 7,
      };
      this.exportData(
        this,
        "activityManage",
        "exportAwarded",
        obj,
        "拉新完成记录"
      );
    },
    exportData,
  },
};
</script>
<style lang="scss" scoped>
.roleManage_main {
  padding: 0 14px;
}
</style>
