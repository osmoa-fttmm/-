/**
  奖品列表
 */
<template>
  <div class="roleManage_main">
    <div class="title">奖品配置</div>
    <xt-table-page
      class="xt_table_page"
      :columns="columns"
      :data="datas"
      :total="total"
      tableTitle="奖品列表"
      :route-data="routeData"
      :buttons-in-row="false"
      :showPageSize="false"
      @on-change="getData"
    >
      <template slot="tableHeaderRight">
        <el-button
          style="margin-left: 16px"
          type="primary"
          size="mini"
          @click="addConfig"
          >新增配置</el-button
        >
      </template>
    </xt-table-page>
    <PrizeSetting
      :rankList="rankList"
      @getDatas="getDatas"
      ref="addConfigRef"
    />
  </div>
</template>

<script>
import subapi from "@/api/subapi";
import XtTablePage from "_c/XtTablePage/index";
import PrizeSetting from "./prizeSetting";
export default {
  components: { XtTablePage, PrizeSetting },
  data() {
    return {
      total: 0,
      id: "",
      datas: [],
      routeData: { name: "activityManage_activity_prizeList" },
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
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
          title: "活动名称",
          key: "activityName",
          align: "center",
          minWidth: 200,
          formatter: function (row) {
            return row.activity ? row.activity.title : "暂无";
          },
        },
        {
          title: "奖品名称",
          key: "prizeName",
          align: "center",
          width: 150,
        },
        {
          title: "奖品类型",
          key: "giftType",
          align: "center",
          width: 120,
          formatter: function (row) {
            if (row.giftType == 1) {
              return "线下";
            } else if (row.giftType == 2) {
              return "线上";
            } else {
              return "谢谢参与";
            }
          },
        },
        {
          title: "商品码",
          key: "sku",
          align: "center",
          width: 180,
        },
        {
          title: "封面图",
          key: "coverImage",
          minWidth: 130,
          align: "center",
          formatter: function (row) {
            return row.coverImage
              ? `<img height='80px' style="display: inline-block;" src="${row.coverImage}" />`
              : "暂无";
          },
        },
        {
          title: "展示图",
          key: "picture",
          minWidth: 130,
          align: "center",
          formatter: function (row) {
            return row.picture
              ? `<img height='80px' style="display: inline-block;" src="${row.picture}" />`
              : "暂无";
          },
        },
        {
          title: "珍珠币奖励数量",
          key: "prizeValue",
          align: "center",
          width: 150,
          sortable: true,
        },
        {
          title: "某用户中该奖励最多次数",
          key: "maxCount",
          align: "center",
          width: 200,
          sortable: true,
        },
        {
          title: "该奖品每日最多中奖次数",
          key: "everydayCount",
          align: "center",
          width: 200,
          sortable: true,
        },
        {
          title: "预设总库存",
          key: "total",
          align: "center",
          width: 160,
          sortable: true,
        },
        {
          title: "已被抽中数量",
          key: "used",
          align: "center",
          width: 160,
          sortable: true,
        },
        {
          title: "中奖几率(分母为百万)",
          key: "percent",
          align: "center",
          width: 200,
          sortable: true,
        },
        {
          title: "转盘奖品摆放顺序(逆时针)",
          key: "sort",
          align: "center",
          width: 220,
          sortable: true,
        },
        {
          title: "是否限量",
          key: "limited",
          align: "center",
          width: 100,
          formatter: function (row) {
            return row.limited == 1 ? "限量" : "不限量";
          },
        },
        {
          title: "过期时间",
          key: "goodsExpirationTime",
          align: "center",
          minWidth: 170,
          formatter: function (row) {
            return row.goodsExpirationTime ? row.goodsExpirationTime : "-";
          },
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
                    this.$refs.addConfigRef.openDialog({id:params.row.id});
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
            btns = [btn1, btn2];
            return h("div", btns);
          },
        },
      ];
      return arr;
    },
  },
  created() {
    this.getActivityList();
  },
  methods: {
    //分页获取奖品列表
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);
      subapi._w.activityManage
        .getPrizePageList(this.pageOpitons)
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
    getActivityList() {
      subapi._w.activityManage.getRankingList({ type: 1 }).then((res) => {
        if (res.err === 0) {
          let arr = [];
          let rs = res.data.list;
          rs.forEach((ele) => {
            arr.push({
              label: ele.title,
              value: ele.id,
            });
          });
          this.rankList = arr;
        }
      });
    },
    // 排行榜配置
    addConfig() {
      this.$refs.addConfigRef.openDialog();
    },
    //删除奖品
    delPrizeInformation(id) {
      this.$confirm("此操作将永久删除该奖品, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          subapi._w.activityManage.delPrizeInformation({ id }).then((res) => {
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
  },
};
</script>
<style lang="scss" scoped>
.roleManage_main {
  padding: 0 14px;
}
</style>
