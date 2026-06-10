/**
  拼团商品
 */
<template>
  <div class="goods_main" v-if="isAdd">
    <div class="title">拼团商品管理</div>
    <xt-table-page
      class="xt_table_page"
      :columns="columns"
      :data="datas"
      :total="total"
      tableTitle="拼团商品列表"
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
          >新增拼团商品</el-button
        >
      </template>
    </xt-table-page>
  </div>
  <AddGroupGoods :actParams="actParams" @closeForm="isAdd = true" v-else />
</template>

<script>
import subapi from "@/api/subapi";
import XtTablePage from "_c/XtTablePage/index";
import AddGroupGoods from "./addGroup.vue";
import { formatDateTime } from "@/utils/utils.js";

export default {
  name: "BargainGoods",
  components: { XtTablePage, AddGroupGoods },
  data() {
    return {
      total: 0,
      id: "",
      datas: [],
      isAdd: true,
      routeData: { name: "commodityLibrary_groupGoods_index" },
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
      actParams: {
        id: "",
      },
      dialogTitle: "",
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
          title: "拼团模式",
          key: "brandType",
          align: "center",
          width: 250,
          formatter: function (row) {
            return row.type == 1
              ? "基础无关联拼团"
              : row.type == 2
              ? "高级拼团1（N人团N个团长）"
              : "高级拼团2（N人团1个团长）";
          },
        },
        {
          title: "状态",
          align: "center",
          key: "status",
          width: 130,
          formatter: function (row) {
            return `<span style="color:${
              row.status == 1 ? "#59C23A" : "#F56C6C"
            }">${row.status == 1 ? "发布" : "未发布"}</span>`;
          },
        },
        {
          title: "商品售价",
          key: "price",
          align: "center",
          minWidth: 120,
        },
        {
          title: "创建时间",
          key: "createAt",
          width: 170,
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
    //分页获取拼团商品
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);
      subapi._w.goodsManage
        .getCollageGoodsList(this.pageOpitons)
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
    // 新增砍价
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
