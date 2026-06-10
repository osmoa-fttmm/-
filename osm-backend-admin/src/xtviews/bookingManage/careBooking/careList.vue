<template>
  <div class="roleManage_main">
    <el-tabs v-model="activeName" type="border-card" @tab-click="handleClick">
      <el-tab-pane name="1" label="护理预约管理">
        <xt-table-page
          class="xt_table_page"
          :columns="columns"
          :data="datas"
          :total="total"
          tableTitle="护理列表"
          :route-data="routeData"
          :buttons-in-row="false"
          :showPageSize="false"
          @on-change="getData"
        >
          <template slot="tableHeaderRight">
            <el-button type="primary" size="mini" @click="addConfig"
              >新增护理</el-button
            >
            <el-button size="mini" type="primary" @click="getShortUrl"
              >复制页面短链</el-button
            >
            <el-button
              size="mini"
              type="primary"
              @click="copyUsername('/pages/subscribe/nurse/index')"
              >复制页面链接</el-button
            >
            <el-button size="mini" type="primary" @click="shareConfig"
              >页面分享配置</el-button
            >
            <el-button size="mini" type="primary" @click="goBookingButton"
              >预约千人千面</el-button
            >
          </template>
        </xt-table-page>
      </el-tab-pane>
      <el-tab-pane name="2" label="banner管理"> </el-tab-pane>
    </el-tabs>
    <!-- 新增配置 -->
    <AddCare :title="dialogTitle" ref="addGoodsRef" @on-success="getDatas" />
    <!-- 新增/编辑 -->
    <AddConfig ref="shareConfigRef" :drawDialogOptions="shareOptions" />
  </div>
</template>

<script>
import subapi from "@/api/subapi";
import XtTablePage from "_c/XtTablePage/index";
import AddCare from "./addCare.vue";
import AddConfig from "@/xtcomponents/DrawDialog";
import {
  formatDateTime,
  exportData,
  parsingTime,
  openPage,
  copyUsername,
} from "@/utils/utils.js";
export default {
  components: { XtTablePage, AddCare, AddConfig },
  data() {
    return {
      activeName: "1",
      total: 0,
      id: "",
      datas: [],
      routeData: { name: "bookingManage_careBooking_careList" },
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
      dialogTitle: "",
      isShowFooter: false,
      enabled: "", //启用状态
      endTime: "",
      rankList: [],
    };
  },
  computed: {
    columns() {
      let arr = [
        {
          title: "护理名",
          key: "nursingName",
          minWidth: 200,
          align: "center",
          searchable: true,
        },
        {
          title: "门店营业时间",
          key: "businessStartTime",
          width: 160,
          sortable: true,
          align: "center",
          searchable: false,
          formatter: function (row) {
            return (
              parsingTime(row.businessStartTime) +
              " ~ " +
              parsingTime(row.businessEndTime)
            );
          },
        },
        {
          title: "护理开始时间",
          key: "startTime",
          width: 140,
          sortable: true,
          align: "center",
        },
        {
          title: "护理结束时间",
          key: "endTime",
          width: 140,
          sortable: true,
          align: "center",
        },
        // {
        //   title: "用户最多可预约次数",
        //   key: "orderNumber",
        //   align: "center",
        //   width: 150,
        // },
        {
          title: "小时内最多可预约人数",
          key: "withinHoursNumber",
          align: "center",
          width: 180,
        },
        {
          title: "护理图",
          key: "picture",
          minWidth: 150,
          align: "center",
          formatter: function (row) {
            return row.picture
              ? `<img width='80px' style="display: inline-block;vertical-align: middle;" src="${row.picture}" />`
              : "暂无";
          },
        },
        {
          title: "扣除珍珠币",
          key: "consumeIntegral",
          align: "center",
          width: 120,
        },
        {
          title: "申请开始时间",
          key: "applyStartTime",
          width: 170,
          sortable: true,
          align: "center",
          formatter: function (row) {
            return formatDateTime(row.applyStartTime);
          },
        },
        {
          title: "申请结束时间",
          key: "applyEndTime",
          width: 170,
          sortable: true,
          align: "center",
          formatter: function (row) {
            return formatDateTime(row.applyEndTime);
          },
        },
        {
          title: "千人千面模板ID",
          key: "templateId",
          minWidth: 180,
          align: "center",
        },
        {
          title: "千人千面模板名称",
          key: "templateName",
          width: 150,
          align: "center",
        },
        {
          title: "操作",
          key: "handleBtn",
          width: 150,
          align: "center",
          render: (h, params) => {
            let btns = [];
            let btn1 = h(
              "el-button",
              {
                props: { size: "small", type: "text" },
                on: {
                  click: () => {
                    this.dialogTitle = "编辑";
                    this.$refs.addGoodsRef.openDialog({ id: params.row.id });
                  },
                },
              },
              "编辑"
            );
            let btn2 = h(
              "el-button",
              {
                props: { size: "small", type: "text" },
                on: {
                  click: () => {
                    this.delNursingOrderDeploy(params.row.id);
                  },
                },
              },
              "删除"
            );
            let btn3 = h(
              "el-button",
              {
                props: { size: "small", type: "text" },
                on: {
                  click: () => {
                    openPage(this, "bookingManage_careBooking_index", null, {
                      giftId: params.row.id,
                    });
                  },
                },
              },
              "申请记录"
            );
            let btn4 = h(
              "el-button",
              {
                props: { size: "small", type: "text" },
                on: {
                  click: () => {
                    let obj = {
                      giftId: params.row.id,
                      type: 3,
                    };
                    this.exportData(
                      this,
                      "bookingManage",
                      "exportNursingOrderDeploy",
                      obj,
                      "申请记录"
                    );
                  },
                },
              },
              "导出申请记录"
            );
            btns = [btn1, btn2, btn3, btn4];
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
  created() {},
  methods: {
    handleClick() {
      if (parseInt(this.activeName) == 2) {
        this.$router.push({ name: "bookingManage_careBooking_banner" });
      }
    },
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);
      subapi._w.bookingManage
        .getPageListNursingOrderDeploy(this.pageOpitons)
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
    // 排行榜配置
    addConfig() {
      this.dialogTitle = "新增";
      this.$refs.addGoodsRef.openDialog();
    },
    doExport() {
      this.exportData(
        this,
        "distributionManage",
        "exportDistributionOneOrTwo",
        {},
        "一二级分销奖励记录"
      );
    },
    goReward() {
      this.$router.push({
        name: "distribution_distributionManage_rewardRecord",
      });
    },
    delNursingOrderDeploy(id) {
      this.$confirm("此操作将永久删除该预约, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          subapi._w.bookingManage.delNursingOrderDeploy({ id }).then((res) => {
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
    shareConfig() {
      this.$refs.shareConfigRef.openDialog({
        id: "2f13282d9e19446493f3d292c7f75515",
      });
    },
    getShortUrl() {
      let obj = {
        pathValue: "/pages/home/index",
        queryPath: "/pages/subscribe/nurse/index",
      };
      subapi._w.activityManage.bindingUrlLink(obj).then((res) => {
        if (res.err === 0) {
          this.copyUsername(res.data);
        }
      });
    },
    goBookingButton() {
      this.$router.push({ name: "bookingManage_careBooking_bookingButton" });
    },
    parsingTime,
    exportData,
    copyUsername,
    formatDateTime,
  },
};
</script>
<style lang="scss" scoped>
.roleManage_main {
  padding: 14px 14px 0;
}
</style>
