<template>
  <div class="integralManage_main">
    <el-tabs v-model="activeName" type="border-card" @tab-click="handleClick">
      <el-tab-pane name="1" label="二级分销管理">
        <xt-table-page
          class="xt_table_page"
          :columns="columns"
          :data="datas"
          :total="total"
          tableTitle="二级分销列表"
          :route-data="routeData"
          :buttons-in-row="false"
          :showPageSize="false"
          @on-change="getData"
        >
          <template slot="tableHeaderRight">
            <el-button type="primary" size="mini" @click="addDistribution"
              >奖励配置</el-button
            >
            <el-button
              type="primary"
              size="mini"
              @click="copyUsername('/pages/promotion/index/index')"
              >复制二级分销链接</el-button
            >
            <el-button type="primary" size="mini" @click="bindUrl"
              >复制二级分销短链</el-button
            >
            <el-button type="primary" size="mini" @click="addPageSetting"
              >页面自定义设置</el-button
            >
            <el-button type="primary" size="mini" @click="doExport"
              >导出记录</el-button
            >
          </template>
        </xt-table-page>
      </el-tab-pane>
      <el-tab-pane name="2" label="二级分销banner"> </el-tab-pane>
      <el-tab-pane name="3" label="二级分销综合奖励"></el-tab-pane>
    </el-tabs>

    <!-- 新增/编辑 -->
    <AddPageSetting
      ref="addPageSettingRef"
      :drawDialogOptions="drawDialogOptions"
      @on-success="getDatas"
    />
  </div>
</template>

<script>
var _ = require("lodash");
import subapi from "@/api/subapi";
import XtTablePage from "_c/XtTablePage/index";
import AddPageSetting from "@/xtcomponents/DrawDialog";
import { formatDateTime, exportData, copyUsername } from "@/utils/utils.js";
import { UserRole, RoleRange } from "@/utils/formatterConfig";
export default {
  components: { XtTablePage, AddPageSetting },
  data() {
    return {
      total: 0,
      id: "",
      datas: [],
      activeName: "1",
      routeData: { name: "distribution_distributionManage_index" },
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
      ruleOptions: [
        {
          value: 1,
          label: "上线",
        },
        {
          value: 2,
          label: "下线",
        },
      ],
      ruleStatus: "", //上/下线状态
    };
  },
  computed: {
    columns() {
      let arr = [
        {
          title: "用户昵称",
          key: "nickName",
          align: "center",
          width: 150,
          searchable: true,
          formatter: function (row) {
            return !_.isEmpty(row.topFans) ? row.topFans.nickName : "";
          },
        },
        {
          title: "用户OPENID",
          key: "openid",
          align: "center",
          width: 150,
          searchable: true,
          formatter: function (row) {
            return !_.isEmpty(row.topFans) ? row.topFans.openid : "";
          },
        },
        {
          title: "用户手机号",
          key: "phone",
          align: "center",
          width: 150,
          searchable: true,
          formatter: function (row) {
            return !_.isEmpty(row.topFans) ? row.topFans.phone : "";
          },
        },
        {
          title: "用户所属门店",
          key: "csStore",
          align: "center",
          width: 150,
          formatter: function (row) {
            return !_.isEmpty(row.topFans) ? row.topFans.csStore : "";
          },
        },
        {
          title: "用户角色",
          key: "shoppingGuide",
          align: "center",
          width: 150,
          searchable: true,
          selectlist: RoleRange,
          formatter: function (row) {
            return !_.isEmpty(row.topFans)
              ? UserRole[row.topFans.shoppingGuide]
              : "";
          },
        },
        {
          title: "一级昵称",
          key: "mainTitle",
          align: "center",
          width: 150,
          formatter: function (row) {
            return !_.isEmpty(row.oneFans) ? row.oneFans.nickName : "";
          },
        },
        {
          title: "一级OPENID",
          key: "mainTitle",
          align: "center",
          width: 150,
          formatter: function (row) {
            return !_.isEmpty(row.oneFans) ? row.oneFans.openid : "";
          },
        },
        {
          title: "一级手机号",
          key: "mainTitle",
          align: "center",
          width: 150,
          formatter: function (row) {
            return !_.isEmpty(row.oneFans) ? row.oneFans.phone : "";
          },
        },
        {
          title: "一级所属门店",
          key: "mainTitle",
          align: "center",
          width: 150,
          formatter: function (row) {
            return !_.isEmpty(row.oneFans) ? row.oneFans.csStore : "";
          },
        },
        {
          title: "一级注册渠道",
          key: "mainTitle",
          align: "center",
          width: 150,
          formatter: function (row) {
            return !_.isEmpty(row.oneFans) ? row.oneFans.registerChannel : "";
          },
        },
        {
          title: "一级注册时间",
          key: "mainTitle",
          align: "center",
          width: 160,
          formatter: function (row) {
            return !_.isEmpty(row.oneFans)
              ? formatDateTime(row.oneFans.createAt)
              : "";
          },
        },
        {
          title: "二级昵称",
          key: "mainTitle",
          align: "center",
          width: 150,
          formatter: function (row) {
            return !_.isEmpty(row.twoFans) ? row.twoFans.nickName : "";
          },
        },
        {
          title: "二级OPENID",
          key: "mainTitle",
          align: "center",
          width: 150,
          formatter: function (row) {
            return !_.isEmpty(row.twoFans) ? row.twoFans.openid : "";
          },
        },
        {
          title: "二级手机号",
          key: "mainTitle",
          align: "center",
          width: 150,
          formatter: function (row) {
            return !_.isEmpty(row.twoFans) ? row.twoFans.phone : "";
          },
        },
        {
          title: "二级所属门店",
          key: "mainTitle",
          align: "center",
          width: 150,
          formatter: function (row) {
            return !_.isEmpty(row.twoFans) ? row.twoFans.csStore : "";
          },
        },
        {
          title: "二级注册渠道",
          key: "mainTitle",
          align: "center",
          width: 150,
          formatter: function (row) {
            return !_.isEmpty(row.twoFans) ? row.twoFans.registerChannel : "";
          },
        },
        {
          title: "二级注册时间",
          key: "mainTitle",
          align: "center",
          width: 160,
          formatter: function (row) {
            return !_.isEmpty(row.twoFans)
              ? formatDateTime(row.twoFans.createAt)
              : "";
          },
        },
        // {
        //   title: "操作",
        //   key: "handleBtn",
        //   width: 120,
        //   align: "center",
        //   render: (h, params) => {
        //     let btns = [];
        //     let btn5 = h(
        //       "el-button",
        //       {
        //         props: {
        //           size: "mini",
        //           type: "text",
        //         },
        //         on: {
        //           click: () => {
        //             let obj = {
        //               id: params.row.id,
        //             };
        //             this.exportData(
        //               this,
        //               "distributionManage",
        //               "exportDistribution",
        //               obj,
        //               "二级分销用户信息"
        //             );
        //           },
        //         },
        //       },
        //       "记录导出"
        //     );
        //     btns = [btn5];
        //     return h("div", btns);
        //   },
        // },
      ];
      return arr;
    },
    // 弹窗表单配置
    drawDialogOptions() {
      let obj = {
        width: 600,
        title: "页面自定义配置",
        direction: "rtl",
        modal: true,
        labelPosition: "top",
        fieldList: [
          {
            title: "推广中心海报标题",
            fieldType: "input",
            key: "extensionPosterTitle",
            defaults: "",
          },
          {
            title: "推广中心分享标题",
            fieldType: "input",
            key: "extensionShareTitle",
            defaults: "",
          },
          {
            title: "推广跳转链接",
            fieldType: "input",
            key: "jumpConnect",
            defaults: "",
          },
          {
            title: "滚动文字",
            fieldType: "input",
            key: "rollWords",
            defaults: "",
          },
          // {
          //   title: "任务中心是否展示在热门内容中",
          //   fieldType: "radio",
          //   key: "isTopContent",
          //   defaults: "",
          //   radioOptions: [
          //     {
          //       name: "展示",
          //       label: "1",
          //     },
          //     {
          //       name: "不展示",
          //       label: "2",
          //     },
          //   ],
          // },
          {
            title: "推广中心是否展示在最热活动列表中",
            fieldType: "radio",
            key: "isTopActivity",
            defaults: "",
            radioOptions: [
              {
                name: "展示",
                label: "1",
              },
              {
                name: "不展示",
                label: "2",
              },
            ],
          },
          {
            title: "推广中心背景图(尺寸750*1624)",
            fieldType: "pic",
            key: "pageBackground",
            defaults: "",
            span: 12,
            picOptions: {
              action: this.$baseUrl + "core/sys/upload",
            },
          },
          {
            title: "推广中心分享图(尺寸660*528)",
            fieldType: "pic",
            key: "extensionSharePicture",
            defaults: "",
            span: 12,
            picOptions: {
              action: this.$baseUrl + "core/sys/upload",
            },
          },
          // {
          //   title: "热门内容模块展示图",
          //   fieldType: "pic",
          //   key: "topContentCoverImage",
          //   defaults: "",
          //   span: 12,
          //   picOptions: {
          //     action: this.$baseUrl + "core/sys/upload",
          //   },
          // },
          {
            title: "最热活动列表展示图(尺寸712*214)",
            fieldType: "pic",
            key: "topActivityCoverImage",
            defaults: "",
            span: 12,
            picOptions: {
              action: this.$baseUrl + "core/sys/upload",
            },
          },
          {
            title: "推广中心海报图(尺寸:520*572,注:572为最高高度,可减小)",
            fieldType: "pic",
            key: "extensionPosterPicture",
            defaults: "",
            span: 12,
            picOptions: {
              action: this.$baseUrl + "core/sys/upload",
            },
          },
          {
            title: "推广按钮图(尺寸686*100)",
            fieldType: "pic",
            key: "buttonPicture",
            defaults: "",
            span: 12,
            picOptions: {
              action: this.$baseUrl + "core/sys/upload",
            },
          },
          {
            title: "帮助中心",
            fieldType: "richText",
            key: "helpCenter",
            defaults: "",
          },
          {
            title: "推广规则",
            fieldType: "richText",
            key: "extensionRule",
            defaults: "",
          },
        ],
        //校验字段
        fieldRules: {
          extensionPosterTitle: [
            { required: true, message: "请输入推广中心海报标题" },
          ],
          extensionShareTitle: [
            { required: true, message: "请输入推广中心分享标题" },
          ],
          jumpConnect: [{ required: true, message: "请输入推广跳转链接" }],
          rollWords: [
            { required: true, message: "请输入滚动字数" },
            { max: 19, message: "不能超过 19 个字符" },
          ],
          isTopActivity: [{ required: true, message: "请选择" }],
          pageBackground: [
            { required: true, message: "请选择任推广中心背景图" },
          ],
          buttonPicture: [{ required: true, message: "请选择推广按钮图" }],
          extensionSharePicture: [
            { required: true, message: "请选择推广中心分享图" },
          ],
          topActivityCoverImage: [
            { required: true, message: "请选择最热活动列表展示图" },
          ],
          // topContentCoverImage: [
          //   { required: true, message: "请选择热门内容模块展示图" },
          // ],
          extensionPosterPicture: [
            { required: true, message: "请选择推广中心海报图" },
          ],
        },
        menuApi: "distributionManage",
        submitFun: "addOrUpDistribution", //提交接口
        detailFun: "getDistribution", //详情接口
      };
      return obj;
    },
  },
  created() {},
  methods: {
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);
      subapi._w.distributionManage
        .getPageListDistribution(this.pageOpitons)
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
    handleClick() {
      if (parseInt(this.activeName) == 2) {
        this.$router.push({ name: "distribution_distributionBanner_index" });
      }
      if (parseInt(this.activeName) == 3) {
        this.$router.push({ name: "distribution_comprehensiveReward_index" });
      }
    },
    //页面自定义配置
    addPageSetting() {
      this.$refs.addPageSettingRef.openDialog({
        id: "0196e0df0d71478690008f508bef6c04",
      });
    },
    doExport() {
      this.exportData(
        this,
        "distributionManage",
        "exportDistribution",
        {},
        "二级分销用户信息"
      );
    },
    bindUrl() {
      subapi._w.activityManage
        .bindingUrlLink({
          pathValue: "/pages/home/index",
          queryPath: "/pages/promotion/index/index",
        })
        .then((res) => {
          if (res.err === 0) {
            this.copyUsername(res.data);
          } else {
            this.$message.error("生成失败,请重新生成");
          }
        });
    },
    // 新增奖励
    addDistribution() {
      this.$router.push({ name: "distribution_distributionManage_goodsList" });
      // const vm = this;
      // openPage(vm, "distribution_distributionManage_addDistribution", { id: "s" });
    },
    // 关闭审核弹窗
    closeDialog() {
      this.id = "";
      this.manuscriptStatus = "";
    },
    copyUsername,
    exportData,
  },
};
</script>
<style lang="scss" scoped>
.integralManage_main {
  padding: 14px 14px 0;
}
</style>
