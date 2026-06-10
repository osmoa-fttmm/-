/**
  积分管理
 */
<template>
  <div class="integralManage_main">
    <div class="title">积分管理</div>
    <xt-table-page
      class="xt_table_page"
      :columns="columns"
      :data="datas"
      :total="total"
      tableTitle="规则列表"
      tableTitleTips="*同类积分规则上线数量必须为一条"
      :route-data="routeData"
      :buttons-in-row="false"
      :showPageSize="false"
      @on-change="getData"
    >
      <template slot="tableHeaderRight">
        <el-select
          class="approveBox"
          size="mini"
          style="width: 140px"
          clearable
          v-model="ruleStatus"
          @change="ruleChange"
          placeholder="状态"
        >
          <el-option
            v-for="ele in ruleOptions"
            :key="ele.value"
            :label="ele.label"
            :value="ele.value"
          >
          </el-option>
        </el-select>
        <el-button
          style="margin-left: 16px"
          type="primary"
          size="mini"
          @click="addIntegralRule()"
          >新增规则</el-button
        >
      </template>
    </xt-table-page>
  </div>
</template>

<script>
import subapi from "@/api/subapi";
import XtTablePage from "_c/XtTablePage/index";
import { formatDateTime, openPage } from "@/utils/utils.js";
export default {
  name: "integral_manage",
  components: { XtTablePage },
  data() {
    return {
      total: 0,
      id: "",
      datas: [],
      routeData: { name: "integral_integralRules_index" },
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
          title: "规则名称",
          key: "name",
          align: "center",
          minWidth: 200,
          searchable: true,
        },
        {
          title: "状态",
          key: "ruleStatus",
          sortable: true,
          width: 200,
          align: "center",
          searchable: false,
          textColor: function (row) {
            // 上线
            if (row.ruleStatus == 1) {
              return "#59C23A";
            } else if (row.ruleStatus == 2) {
              //下线
              return "#F56C6C";
            }
          },
          formatter: function (row) {
            return row.ruleStatus == 1 ? "上线" : "下线";
          },
        },
        {
          title: "规则类别",
          key: "ruleTypeTable",
          width: 200,
          align: "center",
          formatter: function (row) {
            return row.ruleTypeTable ? row.ruleTypeTable.name : "";
          },
        },
        {
          title: "创建时间",
          key: "createAt",
          width: 200,
          sortable: true,
          align: "center",
          searchtype: "daterange",
          formatter: function (row) {
            return formatDateTime(row.createAt);
          },
        },
        {
          title: "更新时间",
          key: "updateAt",
          width: 170,
          sortable: true,
          align: "center",
          searchable: false,
          formatter: function (row) {
            return formatDateTime(row.updateAt);
          },
        },
        {
          title: "操作",
          key: "handleBtn",
          width: 140,
          align: "center",
          render: (h, params) => {
            let btns = [];
            let btn1 = h(
              "el-button",
              {
                props: { size: "small", type: "text" },
                on: {
                  click: () => {
                    let vm = this;
                    openPage(vm, "integral_integralRules_addRules", {
                      id: params.row.id,
                    });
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
                    this.$confirm(
                      params.row.ruleStatus == 2
                        ? "确定发布该规则?"
                        : "确定下线该规则?",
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
                          type: params.row.type,
                        };
                        if (params.row.ruleStatus == 1) {
                          // 下线
                          obj.ruleStatus = 2;
                        } else if (params.row.ruleStatus) {
                          // 发布
                          obj.ruleStatus = 1;
                        }
                        this.setOnLineOrOffLine(obj);
                      })
                      .catch(() => {
                        this.$message({
                          type: "info",
                          message: "已取消",
                        });
                      });
                  },
                },
              },
              params.row.ruleStatus == 1 ? "下线" : "发布"
            );
            btns = [btn1, btn2];
            return h("div", btns);
          },
        },
      ];
      return arr;
    },
  },
  created() {},
  methods: {
    //分页获取官方投稿列表
    getDatas() {
      if (!this.ruleStatus) delete this.pageOpitons.ruleStatus;
      this.$store.commit("user/SET_TABLELOADING", true);
      subapi._w.integralManage.getIntegralList(this.pageOpitons).then((res) => {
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
        this.pageOpitons.ruleStatus = this.ruleStatus;
        this.getDatas();
      }
    },
    // 规则状态筛选
    ruleChange() {
      this.pageOpitons.currpage = 1;
      this.pageOpitons.pagesize = 10;
      this.pageOpitons.ruleStatus = this.ruleStatus;
      this.getDatas();
    },
    // 新增规则
    addIntegralRule() {
      const vm = this;
      openPage(vm, "integral_integralRules_addRules", { id: "s" });
    },
    // 设置规则上下线
    setOnLineOrOffLine(val) {
      subapi._w.integralManage.setRuleStatus(val).then((res) => {
        if (res.err === 0) {
          this.getDatas();
          this.$message.success(res.msg);
        } else {
          this.$message.error(res.msg);
        }
      });
    },
    // 关闭审核弹窗
    closeDialog() {
      this.id = "";
      this.manuscriptStatus = "";
    },
  },
};
</script>
<style lang="scss" scoped>
.integralManage_main {
  padding: 0 14px;
}
</style>
