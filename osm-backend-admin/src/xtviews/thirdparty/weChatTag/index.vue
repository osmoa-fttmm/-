<template>
  <div class="todoList_main">
    <div class="title">企业微信标签管理</div>
    <xt-table-page
      class="xt_table_page"
      :columns="columns"
      :data="datas"
      :total="total"
      tableTitle="标签列表"
      :route-data="routeData"
      :buttons-in-row="false"
      :showPageSize="false"
      @on-change="getData"
    >
      <template slot="tableHeaderRight">
        <el-button
          :loading="loading"
          type="primary"
          size="mini"
          @click="syncData"
          >同步最新企业微信标签信息</el-button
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
      routeData: { name: "thirdparty_weChatTag_index" },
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
          title: "标签组",
          key: "groupName",
          minWidth: 220,
          searchable: true,
          align: "center",
        },
        {
          title: "标签名",
          key: "tagName",
          minWidth: 170,
          searchable: true,
          align: "center",
        },
        {
          title: "标签在小程序关联人数",
          key: "tagMembersCount",
          width: 120,
          align: "center",
        },
        {
          title: "标签组创建时间",
          key: "groupCreateTime",
          width: 170,
          align: "center",
          formatter: function (row) {
            return formatDateTime(row.groupCreateTime);
          },
        },
        {
          title: "标签创建时间",
          key: "tagCreateTime",
          width: 170,
          align: "center",
          formatter: function (row) {
            return formatDateTime(row.tagCreateTime);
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
                  标签详情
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
        .getPageListWechatTagBase(this.pageOpitons)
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
    // goGroup() {
    //   this.openPage(this, "thirdparty_weChatTag_chatGroup");
    // },
    getSyncStatus() {
      this.loading = true;
      subapi._w.thirdManage.getSyncWechatTagStatus({}).then((res) => {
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
      subapi._w.thirdManage.syncDataWechatTagBase({}).then((res) => {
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
