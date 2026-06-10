<template>
  <div class="roleManage_main">
    <xt-table-page
      class="xt_table_page"
      :columns="columns"
      :data="datas"
      :total="total"
      tableTitle="分销奖励商品列表"
      :route-data="routeData"
      :buttons-in-row="false"
      :showPageSize="false"
      @on-change="getData"
    >
      <template slot="tableHeaderRight">
        <el-button
          type="primary"
          size="mini"
          @click="goReward"
          >奖励记录</el-button
        >
        <el-button
          type="primary"
          size="mini"
          @click="doExport"
          >奖励记录导出</el-button
        >
        <el-button
          type="primary"
          size="mini"
          @click="addConfig"
          >新增配置</el-button
        >
      </template>
    </xt-table-page>
    <!-- 新增配置 -->
    <AddGoods :title="dialogTitle" ref="addGoodsRef" @on-success="getDatas" />
  </div>
</template>

<script>
import subapi from "@/api/subapi";
import XtTablePage from "_c/XtTablePage/index";
import AddGoods from "./addGoods.vue";
import { formatDateTime,exportData } from "@/utils/utils.js";
export default {
  components: { XtTablePage, AddGoods },
  data() {
    return {
      total: 0,
      id: "",
      datas: [],
      routeData: { name: "distribution_distributionManage_goodsList" },
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
      dialogTitle: "",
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
          title: "分销类型",
          key: "distributionType",
          align: "center",
          minWidth: 200,
          formatter: function (row) {
            return row.distributionType == 1
              ? "一级分销"
              : row.distributionType == 2
              ? "二级分销"
              : "综合奖励";
          },
        },
        
        {
          title: "商品类型",
          key: "goodsType",
          align: "center",
          width: 200,
          searchable:true,
          selectlist: [
            { name: "珍珠币", value: "1" },
            { name: "实物奖励", value: "2" },
            { name: "珍珠币+实物", value: "3" },
          ],
          formatter: function (row) {
            if (row.goodsType == 1) {
              return "珍珠币";
            } else if (row.goodsType == 2) {
              return "实物奖励";
            } else {
              return "珍珠币+实物";
            }
          },
        },
        {
          title: "商品名称",
          key: "prizeName",
          align: "center",
          width: 150,
        },
        {
          title: "珍珠币奖励数量",
          key: "integral",
          align: "center",
          width: 150,
          sortable: true,
        },
        {
          title: "是否填写收货地址",
          key: "isFillInAddress",
          align: "center",
          width: 150,
          formatter: function (row) {
            return row.isFillInAddress == 1 ? "是" : "否";
          },
        },
        // {
        //   title: "是否核销",
        //   key: "isFillInAddress",
        //   align: "center",
        //   width: 100,
        //   formatter: function (row) {
        //     return row.isFillInAddress == 1 ? "是" : "否";
        //   },
        // },
        {
          title: "开始时间",
          key: "startTime",
          width: 160,
          sortable: true,
          align: "center",
          searchable: false,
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
          searchable: false,
          formatter: function (row) {
            return formatDateTime(row.endTime);
          },
        },
        {
          title: "状态",
          key: "status",
          align: "center",
          width: 120,
          formatter: function (row) {
            return `<span style="color:${
              row.status == 1 ? "#59C23A" : "#F56C6C"
            }">${row.status == 1 ? "上线" : "下线"}</span>`;
          },
        },
        {
          title: "操作",
          key: "handleBtn",
          width: 150,
          align: "center",
          render: (h, params) => {
            let btns = [];
            let btn0 = h(
              "el-button",
              {
                props: {
                  size: "small",
                  type: "text",
                },
                on: {
                  click: () => {
                    this.$confirm(
                      params.row.status == 1
                        ? "确定下线该奖励?"
                        : "确定上线该奖励?",
                      "提示",
                      {
                        confirmButtonText: "确定",
                        cancelButtonText: "取消",
                        type: "warning",
                      }
                    )
                      .then(() => {
                        let obj = {
                          id: params.row.id,
                          status: params.row.status == 1 ? 2 : 1,
                        };
                        this.setOnlineOrOffline(obj);
                      })
                      .catch(() => {});
                  },
                },
              },
              params.row.status == 1 ? "下线" : "上线"
            );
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
                    this.delPrizeInformation(params.row.id);
                  },
                },
              },
              "删除"
            );
            btns = [btn0,btn1, btn2];
            return h("div", btns);
          },
        },
      ];
      return arr;
    },
  },
  created() {},
  methods: {
    //分页获取奖品列表
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);
      subapi._w.distributionManage
        .getDistributionGoodsList(this.pageOpitons)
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
    setOnlineOrOffline(obj) {
      subapi._w.distributionManage.setOnlineOrOffline(obj).then((res) => {
        if (res.err === 0) {
          this.$message.success(res.msg);
          this.getDatas();
        } else {
          this.$message.error(res.msg);
        }
      });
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
    goReward(){
      this.$router.push({name:'distribution_distributionManage_rewardRecord'})
    },
    //删除奖品
    delPrizeInformation(id) {
      this.$confirm("此操作将永久删除该奖品, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          subapi._w.distributionManage
            .delDistributionGoods({ id })
            .then((res) => {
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
    exportData,
  },
};
</script>
<style lang="scss" scoped>
.roleManage_main {
  padding: 14px 14px 0;
}
</style>
