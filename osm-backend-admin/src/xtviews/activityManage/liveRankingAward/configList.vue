/**
  排行榜配置列表
 */
<template>
  <div class="roleManage_main">
    <div class="title">排行榜配置</div>
    <xt-table-page
      class="xt_table_page"
      :columns="columns"
      :data="datas"
      :total="total"
      tableTitle="排行榜配置列表"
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
    <AddConfig :rankList="rankList" @getDatas="getDatas" ref="addConfigRef" />
  </div>
</template>

<script>
import subapi from "@/api/subapi";
import XtTablePage from "_c/XtTablePage/index";
import AddConfig from "./addConfig";
export default {
  components: { XtTablePage, AddConfig },
  data() {
    return {
      total: 0,
      id: "",
      datas: [],
      routeData: { name: "activityManage_liveRankingAward_configList" },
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
        },
        {
          title: "奖项类型",
          key: "rankingType",
          width: 100,
          align: "center",
          searchable: false,
          formatter: function (row) {
            return row.rankingType == 1 ? "参与奖" : "排名奖";
          },
        },
        {
          title: "奖品名称",
          key: "prizeName",
          align: "center",
          width: 150,
        },
        {
          title: "商品码",
          key: "sku",
          align: "center",
          width: 180,
        },
        {
          title: "开始值",
          key: "startNumber",
          align: "center",
          width: 120,
          sortable: true,
        },
        {
          title: "结束值",
          key: "endNumber",
          align: "center",
          width: 120,
          sortable: true,
        },
        {
          title: "保底奖励积分值",
          key: "integral",
          align: "center",
          width: 150,
          sortable: true,
        },
        {
          title: "奖品类型",
          key: "type",
          width: 100,
          align: "center",
          searchable: false,
          formatter: function (row) {
            return row.type == 1 ? "实物" : "非实物";
          },
        },
        {
          title: "商品图",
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
          title: "操作",
          key: "handleBtn",
          width: 120,
          align: "center",
          render: (h, params) => {
            let btns = [];
            let btn1 = h(
              "el-button",
              {
                props: { size: "small", type: "text" },
                on: {
                  click: () => {
                    this.$refs.addConfigRef.openDialog(params.row);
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
                    this.delRankingAward(params.row.id);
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
    this.getRankingList();
  },
  methods: {
    //分页获取排行榜配置列表
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);
      subapi._w.activityManage
        .getRankingAwardList(this.pageOpitons)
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
    getRankingList() {
      subapi._w.activityManage.getRankingList({type:4}).then((res) => {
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
    //删除排行榜
    delRankingAward(id) {
      this.$confirm("此操作将永久删除该排行榜, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          subapi._w.activityManage.delRankingAward({ id }).then((res) => {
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
