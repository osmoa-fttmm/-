/**
  盲盒商品
 */
<template>
  <div class="goods_main" v-if="isAdd">
    <div class="title">盲盒商品管理</div>
    <xt-table-page
      class="xt_table_page"
      :columns="columns"
      :data="datas"
      :total="total"
      tableTitle="盲盒商品列表"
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
          @click="addBargainGoods"
          >新增盲盒商品</el-button
        >
      </template>
    </xt-table-page>
  </div>
  <AddBlindGoods :actParams="actParams" @closeForm="isAdd = true" v-else />
</template>

<script>
import subapi from "@/api/subapi";
import XtTablePage from "_c/XtTablePage/index";
import AddBlindGoods from "./addBlind.vue";
import { formatDateTime } from "@/utils/utils.js";
export default {
  name: "BlindGoods",
  components: { XtTablePage, AddBlindGoods },
  data() {
    return {
      total: 0,
      id: "",
      datas: [],
      isAdd: true,
      routeData: { name: "commodityLibrary_blindBoxGoods_index" },
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
      actParams: {
        id: "",
      },
    };
  },
  computed: {
    columns() {
      let arr = [
        {
          title: "商品名称",
          key: "productName",
          align: "center",
          searchable: true,
          minWidth: 350,
        },
        {
          title: "状态",
          align: "center",
          key: "status",
          searchable: false,
          width: 150,
          textColor: function (row) {
            if (row.status == 1) {
              return "#59C23A";
            } else {
              return "#F56C6C";
            }
          },
          formatter: function (row) {
            return row.status == 1 ? "发布" : "未发布";
          },
        },
        {
          title: "商品价格",
          key: "price",
          align: "center",
          minWidth: 150,
        },
        {
          title: "创建时间",
          key: "createAt",
          width: 180,
          sortable: true,
          align: "center",
          searchtype: "daterange",
          formatter: function (row) {
            return formatDateTime(row.createAt);
          },
        },
        {
          title: "操作",
          key: "handleBtn",
          minWidth: 130,
          align: "center",
          render: (h, params) => {
            let btns = [];
            let btn1 = h(
              "el-button",
              {
                props: {
                  size: "mini",
                  type: "text",
                },
                on: {
                  click: () => {
                    this.actParams.id = params.row.id;
                    this.isAdd = false;
                  },
                },
              },
              "编辑"
            );
            let btn2 = h(
              "el-button",
              {
                props: { size: "mini", type: "text" },
                on: {
                  click: () => {
                    this.delProductBase(params.row.id);
                  },
                },
              },
              "删除"
            );
            btns = [btn1];
            return h("div", btns);
          },
        },
      ];
      return arr;
    },
  },
  created() {},
  methods: {
    //分页获取盲盒商品
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);
      subapi._w.goodsManage
        .getBlindBoxGoodsList(this.pageOpitons)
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
    // 新增盲盒
    addBargainGoods() {
      this.isAdd = false;
      this.actParams = {
        id: "s",
      };
    },
  },
};
</script>
<style lang="scss" scoped>
.brandStory_main {
  padding: 0 14px;
}
</style>
