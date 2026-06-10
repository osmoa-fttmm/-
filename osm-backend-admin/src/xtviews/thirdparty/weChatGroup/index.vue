<template>
  <div class="todoList_main">
    <div class="title">企业微信客户群管理</div>
    <xt-table-page
      class="xt_table_page"
      :columns="columns"
      :data="datas"
      :total="total"
      tableTitle="客户群列表"
      :route-data="routeData"
      :buttons-in-row="false"
      :showPageSize="false"
      @on-change="getData"
    >
      <template slot="tableHeaderRight">
        <el-button type="primary" size="mini" @click="goGroup"
          >客户群编组管理</el-button
        >
        <el-button
          :loading="loading"
          type="primary"
          size="mini"
          @click="syncData"
          >同步最新企业微信客户群信息</el-button
        >
      </template>
    </xt-table-page>
    <Detail ref="detailRef" />
  </div>
</template>

<script>
import subapi from "@/api/subapi";
import XtTablePage from "_c/XtTablePage/index";
import Detail from "./detail.vue";
import { formatDateTime, openPage } from "@/utils/utils";
export default {
  components: { XtTablePage, Detail },
  data() {
    return {
      total: 0,
      id: "",
      title: "",
      datas: [],
      loading: true,
      isShowFooter: false,
      routeData: { name: "thirdparty_weChatGroup_index" },
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
      timer: null,
    };
  },
  computed: {
    columns() {
      let arr = [
        {
          title: "所属企业微信",
          key: "wecomName",
          minWidth: 220,
          searchable: true,
          align: "center",
        },
        {
          title: "群名称",
          key: "name",
          minWidth: 220,
          searchable: true,
          align: "center",
        },
        {
          title: "客户群ID",
          key: "chatId",
          minWidth: 220,
          searchable: true,
          align: "center",
        },
        {
          title: "群主ID",
          key: "owner",
          minWidth: 170,
          align: "center",
        },
        {
          title: "群成员总数",
          key: "groupMembersCount",
          width: 120,
          align: "center",
        },
        {
          title: "小程序中人数",
          key: "appletCount",
          width: 120,
          align: "center",
        },
        {
          title: "群创建时间",
          key: "createTime",
          width: 170,
          align: "center",
          formatter: function (row) {
            return formatDateTime(row.createTime * 1000);
          },
        },
        {
          title: "操作",
          key: "handleBtn",
          width: 100,
          align: "center",
          render: (h, params) => {
            return (
              <span>
                <el-button
                  type="text"
                  onClick={() => {
                    this.$refs.detailRef.openDialog(params.row.id);
                  }}
                >
                  群详情
                </el-button>
              </span>
            );
          },
        },
      ];
      return arr;
    },
  },
  created() {
    this.getSyncStatus();
  },
  methods: {
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);
      subapi._w.thirdManage
        .getPageListWechatCustomerBase(this.pageOpitons)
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
    goGroup() {
      this.openPage(this, "thirdparty_weChatGroup_chatGroup");
    },
    getSyncStatus() {
      this.loading = true;
      subapi._w.thirdManage.getSyncStatus({}).then((res) => {
        if (res.err === 0) {
          if (res.data) {
            this.timer = setTimeout(() => {
              this.getSyncStatus();
            }, 2000);
          } else {
            if (this.timer) {
              clearTimeout(this.timer);
            }
            this.getDatas();
            this.loading = false;
          }
        }
      });
    },
    syncData() {
      this.loading = true;
      subapi._w.thirdManage.syncDataWechatCustomerBase({}).then((res) => {
        if (res.err === 0) {
          this.getSyncStatus();
          this.$message.success("数据同步中,请稍后查看...");
        } else {
          this.$message.warning(res.msg);
        }
      });
    },
    formatDateTime,
    openPage,
  },
};
</script>
<style lang="scss" scoped>
.todoList_main {
  padding: 0 14px;
}
</style>
