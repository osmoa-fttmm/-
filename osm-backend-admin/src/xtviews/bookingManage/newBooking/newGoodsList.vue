<template>
  <div class="roleManage_main">
    <el-tabs v-model="activeName" type="border-card" @tab-click="handleClick">
      <el-tab-pane name="1" label="新品预约管理">
        <xt-table-page
          class="xt_table_page"
          :columns="columns"
          :data="datas"
          :total="total"
          tableTitle="新品列表"
          :route-data="routeData"
          :buttons-in-row="false"
          :showPageSize="false"
          @on-change="getData"
        >
          <template slot="tableHeaderRight">
            <el-button type="primary" size="mini" @click="addConfig"
              >新增新品</el-button
            >
            <el-button size="mini" type="primary" @click="getShortUrl"
              >复制页面短链</el-button
            >
            <el-button
              size="mini"
              type="primary"
              @click="copyUsername('/pages/subscribe/newProduct/index')"
              >复制页面链接</el-button
            >
            <el-button size="mini" type="primary" @click="shareConfig"
              >页面分享配置</el-button
            >
            <el-button size="mini" type="primary" @click="goConfig"
              >预约千人千面</el-button
            >
          </template>
        </xt-table-page>
      </el-tab-pane>
      <el-tab-pane name="2" label="banner管理"> </el-tab-pane>
    </el-tabs>

    <!-- 新增配置 -->
    <AddGoods :title="dialogTitle" ref="addGoodsRef" @on-success="getDatas" />
    <!-- 新增/编辑 -->
    <AddConfig ref="shareConfigRef" :drawDialogOptions="shareOptions" />
  </div>
</template>

<script>
import subapi from "@/api/subapi";
import XtTablePage from "_c/XtTablePage/index";
import AddGoods from "./addGoods.vue";
import AddConfig from "@/xtcomponents/DrawDialog";
import {
  formatDateTime,
  exportData,
  copyUsername,
  openPage,
} from "@/utils/utils.js";
export default {
  components: { XtTablePage, AddGoods, AddConfig },
  data() {
    return {
      activeName: "1",
      total: 0,
      id: "",
      datas: [],
      routeData: { name: "bookingManage_newBooking_newGoodsList" },
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
      dialogTitle: "",
      isShowFooter: false,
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
      endTime: "",
      rankList: [],
    };
  },
  computed: {
    columns() {
      let arr = [
        {
          title: "新品名",
          key: "prizeName",
          align: "center",
          minWidth: 150,
          searchable: true,
        },
        {
          title: "商品码",
          key: "sku",
          width: 120,
          align: "center",
        },
        {
          title: "新品图",
          key: "picture",
          width: 150,
          align: "center",
          formatter: function (row) {
            return row.picture
              ? `<img width='80px' style="display: inline-block;vertical-align: middle;" src="${row.picture}" />`
              : "暂无";
          },
        },
        {
          title: "库存(中奖份数)",
          key: "stockNum",
          width: 120,
          align: "center",
        },
        {
          title: "已发放数量",
          key: "useStockNum",
          width: 120,
          align: "center",
        },
        {
          title: "开始时间",
          key: "startTime",
          width: 160,
          sortable: true,
          align: "center",
          formatter: function (row) {
            return formatDateTime(row.startTime);
          },
        },
        {
          title: "结束时间",
          key: "endTime",
          width: 160,
          sortable: true,
          align: "center",
          formatter: function (row) {
            return formatDateTime(row.endTime);
          },
        },
        {
          title: "开奖时间",
          key: "lotteryTime",
          width: 160,
          sortable: true,
          align: "center",
          formatter: function (row) {
            return formatDateTime(row.lotteryTime);
          },
        },
        {
          title: "扣除珍珠币",
          key: "consumeIntegral",
          width: 120,
          align: "center",
        },
        {
          title: "邮寄/到店领取",
          key: "isFillInAddress",
          align: "center",
          width: 150,
          formatter: function (row) {
            return row.isFillInAddress == 1 ? "邮寄" : "到店领取";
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
          minWidth: 200,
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
                    this.delNewOrderGoods(params.row.id);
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
                    openPage(this, "bookingManage_newBooking_index", null, {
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
                      giftId:params.row.id,
                      type:2
                    }
                    this.exportData(
                      this,
                      "bookingManage",
                      "exportNewOrderData",
                      obj,
                      "申请记录"
                    );
                  },
                },
              },
              "导出申请记录"
            );
            let btn5 = h(
              "el-button",
              {
                props: { size: "small", type: "text" },
                on: {
                  click: () => {
                    openPage(this, "bookingManage_newBooking_awardRecord", null, {
                      giftId: params.row.id
                    });
                  },
                },
              },
              "中奖记录"
            );
            let btn6 = h(
              "el-button",
              {
                props: { size: "small", type: "text" },
                on: {
                  click: () => {
                    let obj = {
                      giftId:params.row.id,
                      lotteryStatus:2,
                      type:2
                    }
                    this.exportData(
                      this,
                      "bookingManage",
                      "exportNewOrderData",
                      obj,
                      "中奖记录"
                    );
                  },
                },
              },
              "导出中奖记录"
            );
            btns = [btn1, btn2, btn3, btn4, btn5, btn6];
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
            title: "新品预约海报标题",
            fieldType: "input",
            key: "integralExchangePosterTitle",
            defaults: "",
          },
          {
            title: "新品预约海报图(尺寸:520*572,注:572为最高高度,可减小)",
            fieldType: "pic",
            key: "integralExchangePosterPicture",
            defaults: "",
            picOptions: {
              action: this.$baseUrl + "core/sys/upload",
            },
          },
          {
            title: "新品预约分享标题",
            fieldType: "input",
            key: "integralExchangeShareTitle",
            defaults: "",
          },
          {
            title: "新品预约分享图(尺寸660*528)",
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
            defaults: 2,
          },
        ],
        //校验字段
        fieldRules: {
          integralExchangePosterTitle: [
            { required: true, message: "请输入新品预约海报标题" },
          ],
          integralExchangeShareTitle: [
            { required: true, message: "请输入新品预约分享标题" },
          ],
          integralExchangerSharePicture: [
            { required: true, message: "请选择新品预约分享图" },
          ],
          integralExchangePosterPicture: [
            { required: true, message: "请选择新品预约海报图" },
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
        this.$router.push({ name: "bookingManage_newBooking_banner" });
      }
    },
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);
      subapi._w.bookingManage
        .getPageListNewOrderGoods(this.pageOpitons)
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
    delNewOrderGoods(id) {
      this.$confirm("此操作将永久删除该新品, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          subapi._w.bookingManage.delNewOrderGoods({ id }).then((res) => {
            if (res.err === 0) {
              this.$message.success(res.msg);
              this.getDatas();
            } else {
              this.$message.error(res.msg);
            }
          });
        })
        .catch(() => {
        });
    },
    // 排行榜配置
    addConfig() {
      this.dialogTitle = "新增";
      this.$refs.addGoodsRef.openDialog();
    },
    shareConfig() {
      this.$refs.shareConfigRef.openDialog({
        id: "b9594b8a403d4e3493bf7ee5b9082873",
      });
    },
    getShortUrl() {
      let obj = {
        pathValue: "/pages/home/index",
        queryPath: "/pages/subscribe/newProduct/index",
      };
      subapi._w.activityManage.bindingUrlLink(obj).then((res) => {
        if (res.err === 0) {
          this.copyUsername(res.data);
        }
      });
    },
    goConfig() {
      this.$router.push({ name: "bookingManage_newBooking_bookingButton" });
    },
    goReward() {
      this.$router.push({
        name: "distribution_distributionManage_rewardRecord",
      });
    },
    exportData,
    copyUsername,
  },
};
</script>
<style lang="scss" scoped>
.roleManage_main {
  padding: 14px 14px 0;
}
</style>
