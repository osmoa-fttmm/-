/**
  门店二维码
 */
<template>
  <div class="todoList_main">
    <div class="title">门店二维码管理</div>
    <xt-table-page
      class="xt_table_page"
      :columns="columns"
      :data="datas"
      :total="total"
      tableTitle="门店二维码列表"
      :route-data="routeData"
      :buttons-in-row="false"
      :showPageSize="false"
      @on-change="getData"
    >
      <template slot="tableHeaderRight">
        <el-button size="mini" type="primary" @click="addQrCode"
          >新增门店二维码</el-button
        >
      </template>
    </xt-table-page>
    <AddQrCode
      ref="qrCodeRef"
      :title="title"
      :isShowFooter="isShowFooter"
      @on-success="getDatas"
    />
  </div>
</template>

<script>
import subapi from "@/api/subapi";
import XtTablePage from "_c/XtTablePage/index";
import AddQrCode from "./addQrCode.vue";
import { copyUsername } from "@/utils/utils.js";
export default {
  components: { XtTablePage, AddQrCode },
  data() {
    return {
      total: 0,
      id: "",
      datas: [],
      routeData: { name: "storeManage_storeQrCode_index" },
      contributeDetailDialog: false, //投稿详情弹窗
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
      title: "",
      loading: false,
      isShowFooter: false,
    };
  },
  computed: {
    columns() {
      let arr = [
        {
          title: "渠道名称",
          key: "type",
          minWidth: 200,
          searchable: true,
          align: "center",
        },
        {
          title: "门店名称",
          key: "storeName",
          minWidth: 200,
          searchable: true,
          align: "center",
          formatter: function (row) {
            return row.store ? row.store.name : "暂无";
          },
        },
        {
          title: "门店ID",
          key: "storeId",
          minWidth: 200,
          searchable: true,
          align: "center",
          formatter: function (row) {
            return row.storeId ? row.storeId : "暂无";
          },
        },
        {
          title: "扫码次数",
          key: "scanCount",
          width: 180,
          sortable: true,
          align: "center",
        },
        {
          title: "扫码人数",
          key: "scanUserCount",
          width: 180,
          sortable: true,
          align: "center",
        },
        {
          title: "门店二维码",
          key: "qrCode",
          width: 200,
          align: "center",
          searchable: false,
          formatter: function (row) {
            return `<img loading="lazy" height='120px' style="display: inline-block;" src="data:image/png;base64,${row.qrCode}" />`;
          },
        },
        {
          title: "操作",
          key: "handleBtn",
          width: 200,
          align: "center",
          render: (h, params) => {
            let btns = [];
            let btn0 = h(
              "el-button",
              {
                props: {
                  size: "mini",
                  type: "text",
                },
                on: {
                  click: () => {
                    var a = document.createElement("a");
                    var event = new MouseEvent("click");
                    a.download = `${params.row.type}.png`;
                    a.href = `data:image/png;base64,${params.row.qrCode}`;
                    a.dispatchEvent(event);
                  },
                },
              },
              "下载二维码"
            );
            let btn1 = h(
              "el-button",
              {
                props: {
                  size: "mini",
                  type: "text",
                  disabled: params.row.type == 1,
                },
                on: {
                  click: () => {
                    this.title = "编辑门店二维码";
                    this.isShowFooter = false;
                    this.$refs.qrCodeRef.openDialog({ id: params.row.id });
                  },
                },
              },
              "编辑"
            );
            let btn2 = h(
              "el-button",
              {
                props: {
                  size: "mini",
                  type: "text",
                  disabled: params.row.type == 1,
                },
                on: {
                  click: () => {
                    let obj = {
                      pathValue: "/pages/home/index",
                      queryPath: "/pages/storeQrcode/index",
                      param: params.row.id,
                    };
                    this.creatUrlShort(obj);
                  },
                },
              },
              "门店短链"
            );
            btns = [btn0, btn2];
            return h("div", btns);
          },
        },
      ];
      return arr;
    },
  },
  created() {},
  methods: {
    //分页获取门店列表
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);
      subapi._w.storeManage
        .getStoreQrCodePageList(this.pageOpitons)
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
    creatUrlShort(obj) {
      if (this.loading) return;
      this.loading = true;
      subapi._w.activityManage.bindingUrlLink(obj).then((res) => {
        if (res.err === 0) {
          this.copyUsername(res.data);
          this.loading = false;
        } else {
          this.$message.error(res.msg);
        }
      });
    },
    addQrCode() {
      this.title = "新增门店二维码";
      this.isShowFooter = false;
      this.$refs.qrCodeRef.openDialog();
    },
    copyUsername,
  },
};
</script>
<style lang="scss" scoped>
.todoList_main {
  padding: 0 14px;
}
</style>
