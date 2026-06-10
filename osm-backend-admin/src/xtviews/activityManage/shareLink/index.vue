/**
  分享链路管理
 */
<template>
  <div class="roleManage_main" v-if="isAdd">
    <div class="title">分享链路管理</div>
    <xt-table-page
      class="xt_table_page"
      :columns="columns"
      :data="datas"
      :total="total"
      tableTitle="分享链路列表"
      :route-data="routeData"
      :buttons-in-row="false"
      :showPageSize="false"
      exportUrl="activityManage.exportActivityShareClick,分享链路记录"
      @on-change="getData"
    >
    </xt-table-page>
  </div>
</template>

<script>
import subapi from "@/api/subapi";
import XtTablePage from "_c/XtTablePage/index";
import { copyUsername } from "@/utils/utils.js";
import { fansType, UserRole,ActivityType } from "@/utils/formatterConfig";
export default {
  components: { XtTablePage },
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
      routeData: { name: "activityManage_shareLink_index" },
    };
  },
  computed: {
    columns() {
      let arr = [
        {
          title: "活动名称",
          key: "activityName",
          align: "center",
          searchable: true,
          minWidth: 200,
        },
        {
          title: "活动类型",
          key: "type",
          align: "center",
          width: 100,
          formatter: function (row) {
            return ActivityType[row.type];
          },
        },
        {
          title: "分享人当前昵称",
          key: "invitedNickName",
          align: "center",
          width: 150,
          formatter: function (row) {
            return row.invitedFans?row.invitedFans.nickName:'';
          },
        },
        {
          title: "分享人openid",
          key: "invitedOpenid",
          align: "center",
          searchable: true,
          width: 150,
        },
        {
          title: "分享人手机号",
          key: "invitedPhone",
          align: "center",
          searchable: true,
          width: 120,
          formatter: function (row) {
            return row.invitedFans?row.invitedFans.phone:'';
          },
        },
        {
          title: "分享人分享当时角色",
          key: "invitedRole",
          align: "center",
          width: 150,
          formatter: function (row) {
            return row.invitedFans?UserRole[row.invitedFans.shoppingGuide]:'';
          },
        },
        {
          title: "分享人分享当时所属门店",
          key: "invitedStoreName",
          align: "center",
          width: 150,
        },
        {
          title: "点击人昵称",
          key: "clickNickName",
          align: "center",
          width: 150,
          formatter: function (row) {
            return row.clickFans?row.clickFans.nickName:'';
          },
        },
        {
          title: "点击人openid",
          key: "openid",
          align: "center",
          searchable: true,
          width: 150,
        },
        {
          title: "点击人点击时角色",
          key: "clickRole",
          align: "center",
          width: 150,
          formatter: function (row) {
            return row.clickFans?UserRole[row.clickFans.shoppingGuide]:'';
          },
        },
        {
          title: "点击人点击时状态",
          key: "fansType",
          align: "center",
          width: 150,
          searchable: true,
          selectlist: [
            { name: "新游客", value: "1" },
            { name: "游客", value: "2" },
            { name: "浅注册", value: "3" },
            { name: "深注册", value: "4" },
          ],
          formatter: function (row) {
            return fansType[row.fansType];
          },
        },
        {
          title: "点击人是否通过该活动完成新用户深注册",
          key: "newUserStatus",
          align: "center",
          minWidth: 200,
          formatter: function (row) {
            return row.newUserStatus == 1 ? "是" : "否";
          },
        },
      ];
      return arr;
    },
  },
  created() {},
  methods: {
    //分页获取列表
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);
      subapi._w.activityManage
        .getSharePullNewPageList(this.pageOpitons)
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
    copyUsername,
  },
};
</script>
<style lang="scss" scoped>
.roleManage_main {
  padding: 0 14px;
}
</style>
