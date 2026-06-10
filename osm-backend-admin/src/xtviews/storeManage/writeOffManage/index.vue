<template>
  <div class="userTitle_main">
    <div class="title">导购基础奖励管理</div>
    <xt-table-page
      class="xt_table_page"
      :columns="columns"
      :data="datas"
      :total="total"
      tableTitle="导购基础奖励列表"
      :route-data="routeData"
      :buttons-in-row="false"
      :showPageSize="false"
      @on-change="getData"
    >
      <template slot="tableHeaderRight">
        <el-button size="mini" type="primary" @click="editRule"
          >编辑基础奖励规则</el-button
        >
        <el-button size="mini" type="primary" @click="addReward"
          >新增基础奖励</el-button
        >
      </template>
    </xt-table-page>
    <!-- 规则修改 -->
    <AddRule ref="addRuleRef" :dialogOptions="dialogOptions" />
  </div>
</template>

<script>
import subapi from "@/api/subapi";
import XtTablePage from "_c/XtTablePage/index";
import AddRule from "_c/AddManuscriptDialog/index";
import { formatDateTime, openPage } from "@/utils/utils.js";
export default {
  components: { XtTablePage, AddRule },
  data() {
    return {
      total: 0,
      id: "",
      datas: [],
      routeData: { name: "storeManage_writeOffManage_index" },
      loading: false, //按钮loading
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
    };
  },
  computed: {
    columns() {
      let arr = [
        {
          title: "标题",
          key: "title",
          minWidth: 180,
          align: "center",
        },
        {
          title: "类型",
          key: "type",
          width: 130,
          align: "center",
          searchable: true,
          selectlist: [
            { name: "拉新", value: "1" },
            { name: "核销", value: "2" },
            { name: "活动分享", value: "3" },
          ],
          formatter: function (row) {
            return row.type == 1 ? "拉新" : row.type == 2 ? "核销" : "活动分享";
          },
        },
        {
          title: "任务当前状态",
          key: "activityStatus",
          width: 130,
          align: "center",
          formatter: function (row) {
            return row.activityStatus == 1
              ? "未开始"
              : row.activityStatus == 2
              ? "进行中"
              : "已结束";
          },
        },
        {
          title: "状态",
          key: "status",
          align: "center",
          width: 130,
          formatter: function (row) {
            return `<span style="color:${
              row.status == 1 ? "#59C23A" : "#F56C6C"
            }">${row.status == 1 ? "上线" : "下线"}</span>`;
          },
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
          title: "操作",
          key: "handleBtn",
          width: 280,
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
                    let vm = this;
                    openPage(vm, "storeManage_writeOffManage_addReward", {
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
                      params.row.status == 1
                        ? "确定下线该任务?"
                        : "确定上线该任务?",
                      "提示",
                      {
                        confirmButtonText: "确定",
                        cancelButtonText: "取消",
                        type: "warning",
                      }
                    ).then(() => {
                      let obj = {
                        id: params.row.id,
                        status: params.row.status == 1 ? 2 : 1,
                      };
                      this.setOnlineOrOfflineBaBasicReward(obj);
                    });
                  },
                },
              },
              params.row.status == 1 ? "下线" : "上线"
            );
            let btn3 = h(
              "el-button",
              {
                props: {
                  size: "small",
                  type: "text",
                },
                on: {
                  click: () => {
                    this.delBaBasicReward(params.row.id);
                  },
                },
              },
              "删除"
            );
            let btn4 = h(
              "el-button",
              {
                props: {
                  size: "small",
                  type: "text",
                },
                on: {
                  click: () => {
                    const vm = this;
                    openPage(vm, "storeManage_writeOffManage_taskRecord", {
                      id: params.row.id,
                    });
                  },
                },
              },
              "奖励记录"
            );
            let btn5 = h(
              "el-button",
              {
                props: {
                  size: "mini",
                  type: "text",
                },
                on: {
                  click: () => {
                    this.$confirm("确定导出该记录?", "提示", {
                      confirmButtonText: "确定",
                      cancelButtonText: "取消",
                      type: "warning",
                    }).then(() => {
                      this.exportBaComplete({
                        rewardId: params.row.id,
                      });
                    });
                  },
                },
              },
              "奖励记录导出"
            );
            btns = [btn1, btn2, btn3, btn4, btn5];
            return h("div", btns);
          },
        },
      ];
      return arr;
    },
    // 弹窗表单配置
    dialogOptions() {
      let obj = {
        width: "800px",
        title: "BA基础奖励规则配置",
        labelPosition: "top",
        fieldList: [
          {
            title: "规则",
            fieldType: "richText",
            key: "baBasicRewardRule",
            defaults: "",
          },
        ],
        //校验字段
        fieldRules: {
          baBasicRewardRule: [{ required: true, message: "请输入规则" }],
        },
        menuApi: "privacyManage",
        submitFun: "addOrUpPrivacy",
        detailFun: "getPrivacyDetail",
      };
      return obj;
    },
  },
  created() {},
  methods: {
    //分页获取ba奖励列表
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);
      subapi._w.storeManage.getBaBasicReward(this.pageOpitons).then((res) => {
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
    editRule() {
      this.$refs.addRuleRef.openDialog({
        id: "ad37170ab3da4482bf0b09017e7f4150",
      });
    },
    //删除任务
    delBaBasicReward(id) {
      this.$confirm("此操作将永久删除该任务, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          subapi._w.storeManage
            .delBaBasicReward({
              id,
            })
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
    exportBaComplete(val) {
      subapi._w.storeManage.exportBaComplete(val).then((res) => {
        const link = document.createElement("a");
        let blob = new Blob([res], {
          type: "application/vnd.ms-excel",
        });
        link.style.display = "none";
        link.href = URL.createObjectURL(blob);
        link.download = `奖励完成记录.xlsx`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      });
    },
    // 设置任务上下线
    setOnlineOrOfflineBaBasicReward(val) {
      subapi._w.storeManage.setOnlineOrOfflineBaBasicReward(val).then((res) => {
        if (res.err === 0) {
          this.getDatas();
          this.$message.success(res.msg);
        } else {
          this.$message.error(res.msg);
        }
      });
    },
    //新增基础奖励
    addReward() {
      const vm = this;
      openPage(vm, "storeManage_writeOffManage_addReward", { id: "s" });
    },
  },
};
</script>
<style lang="scss" scoped>
.userTitle_main {
  padding: 0 14px;
}
</style>
