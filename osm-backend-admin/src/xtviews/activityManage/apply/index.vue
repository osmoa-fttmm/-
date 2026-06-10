<template>
  <div class="roleManage_main">
    <div class="title">活动申请管理</div>
    <xt-table-page
      class="xt_table_page"
      :columns="columns"
      :data="datas"
      :total="total"
      tableTitle="活动申请列表"
      :route-data="routeData"
      :buttons-in-row="false"
      :showPageSize="false"
      @on-change="getData"
    >
    </xt-table-page>
    <!-- 详情 -->
    <ApplyDetail
      ref="ApplyDetailRef"
      :drawDialogOptions="drawDialogOptions"
      :isShowFooter="true"
      @on-success="getDatas"
    />
    <SendMessage ref="sendMessageRef" @on-success="getDatas"/>
  </div>
</template>

<script>
import subapi from "@/api/subapi";
import XtTablePage from "_c/XtTablePage/index";
import ApplyDetail from "@/xtcomponents/DrawDialog";
import SendMessage from "./sendMessage.vue"
import { copyUsername, formatDateTime } from "@/utils/utils.js";
import { ActivityType, ActivityTypeSelect } from "@/utils/formatterConfig";
export default {
  components: { XtTablePage, ApplyDetail,SendMessage },
  data() {
    return {
      isAdd: true,
      datas: [],
      total: 0,
      title: "",
      isShowFooter: false,
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
      routeData: { name: "activityManage_apply_index" },
    };
  },
  computed: {
    columns() {
      let arr = [
        {
          title: "昵称",
          key: "nickName",
          align: "center",
          searchable: true,
          minWidth: 200,
        },
        {
          title: "OPENID",
          key: "openid",
          align: "center",
          minWidth: 150,
        },
        {
          title: "活动类型",
          key: "activityType",
          align: "center",
          width: 130,
          searchable: true,
          selectlist: ActivityTypeSelect,
          formatter: function (row) {
            return ActivityType[row.activityType];
          },
        },
        {
          title: "期望奖品类型",
          key: "giftType",
          align: "center",
          width: 130,
          formatter: function (row) {
            return row.giftType == 1
              ? "珍珠币"
              : row.giftType == 2
              ? "实物奖"
              : "实物 + 珍珠币";
          },
        },
        // {
        //   title: "申请是否通过",
        //   key: "isApplyPass",
        //   align: "center",
        //   width: 140,
        //   formatter: function (row) {
        //     return row.isApplyPass == 0
        //       ? "审核中"
        //       : row.isApplyPass == 1
        //       ? "未通过"
        //       : "通过";
        //   },
        // },
        {
          title: "是否发生消息推送",
          key: "messagePush",
          align: "center",
          width: 140,
          formatter: function (row) {
            return row.messagePush == 1 ? "未发送" : "已发送";
          },
        },
        {
          title: "期望开始时间",
          key: "startTime",
          width: 170,
          sortable: true,
          align: "center",
          searchtype: "daterange",
          formatter: function (row) {
            return formatDateTime(row.startTime);
          },
        },
        {
          title: "期望结束时间",
          key: "endTime",
          width: 170,
          sortable: true,
          align: "center",
          searchtype: "daterange",
          formatter: function (row) {
            return formatDateTime(row.endTime);
          },
        },
        {
          title: "操作",
          key: "handleBtn",
          minWidth: 110,
          align: "center",
          render: (h, params) => {
            let btns = [];
            let btn1 = h(
              "el-button",
              {
                props: {
                  size: "small",
                  type: "text",
                },
                on: {
                  click: () => {
                    this.$refs.ApplyDetailRef.openDialog({ id: params.row.id });
                  },
                },
              },
              "详情"
            );
            let btn2 = h(
              "el-button",
              {
                props: {
                  size: "small",
                  type: "text",
                  disabled:params.row.messagePush==1?false:true
                },
                on: {
                  click: () => {
                    let obj = {
                      infoSource:params.row.id,
                      userId:params.row.openid,
                    }
                    this.$refs.sendMessageRef.openDialog(obj);
                  },
                },
              },
              "发送通知"
            );
            btns = [btn1,btn2];
            return h("div", btns);
          },
        },
      ];
      return arr;
    },
    // 弹窗表单配置
    drawDialogOptions() {
      let obj = {
        width: "30%",
        title: "申请详情",
        direction: "rtl",
        modal: true,
        labelPosition: "top",
        fieldList: [
          {
            title: "昵称",
            fieldType: "input",
            key: "nickName",
            defaults: "",
          },
          {
            title: "OPENID",
            fieldType: "input",
            key: "openid",
            defaults: "",
          },
          {
            title: "活动类型",
            fieldType: "select",
            key: "activityType",
            defaults: "",
            selectOptions: {
              list: ActivityTypeSelect,
              multiple: false,
            },
          },
          // {
          //   title: "开始结束时间",
          //   fieldType: "dateRange",
          //   key: "timeLimit",
          //   defaults: [],
          // },
          {
            title: "期望奖品类型",
            fieldType: "radio",
            key: "giftType",
            defaults: "",
            radioOptions: [
              {
                name: "珍珠币",
                label: "1",
              },
              {
                name: "实物奖",
                label: "2",
              },
              {
                name: "实物 + 珍珠币",
                label: "3",
              },
            ],
          },
          {
            title: "是否发生消息推送",
            fieldType: "radio",
            key: "messagePush",
            defaults: "",
            radioOptions: [
              {
                name: "未发送",
                label: "1",
              },
              {
                name: "已发送",
                label: "2",
              },
            ],
          },
          {
            title: "原因备注",
            fieldType: "textarea",
            key: "reasonRemarks",
            defaults: "",
          },
        ],
        //校验字段
        fieldRules: {},
        menuApi: "activityManage",
        detailFun: "getActivityApplyDetails", //banner详情接口
      };
      return obj;
    },
  },
  created() {},
  methods: {
    //分页获取列表
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);
      subapi._w.activityManage
        .getActivityApplyPageList(this.pageOpitons)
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
        this.getDatas();
      }
    },
    formatDateTime,
    copyUsername,
  },
};
</script>
<style lang="scss" scoped>
.roleManage_main {
  padding: 0 14px;
}
</style>
