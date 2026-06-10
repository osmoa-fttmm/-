/**
  砍价商品
 */
<template>
  <div class="goods_main" v-if="isAdd">
    <div class="title">砍价商品管理</div>
    <xt-table-page
      class="xt_table_page"
      :columns="columns"
      :data="datas"
      :total="total"
      tableTitle="砍价商品列表"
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
          >新增砍价商品</el-button
        >
      </template>
    </xt-table-page>
  </div>
  <AddBarginGoods :actParams="actParams" @closeForm="isAdd = true" v-else />
</template>

<script>
import subapi from "@/api/subapi";
import XtTablePage from "_c/XtTablePage/index";
import AddBarginGoods from "./addBargain.vue";
import { formatDateTime } from "@/utils/utils.js";
import { BargainType } from "@/utils/formatterConfig";
export default {
  name: "BargainGoods",
  components: { XtTablePage, AddBarginGoods },
  data() {
    return {
      total: 0,
      id: "",
      datas: [],
      isAdd: true,
      routeData: { name: "commodityLibrary_bargainGoods_index" },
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
          searchable:true,
          minWidth: 350,
        },
        {
          title: "砍价模式",
          key: "brandType",
          align: "center",
          searchable: false,
          minWidth: 200,
          formatter: function (row) {
            return BargainType[row.type];
          },
        },
        {
          title: "状态",
          align: "center",
          key: "status",
          searchable: false,
          width: 130,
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
          title: "商品原价",
          key: "price",
          align: "center",
          minWidth: 120,
        },
        {
          title: "商品底价",
          key: "disPrice",
          align: "center",
          minWidth: 120,
        },
        {
          title: "帮砍人数",
          key: "haggleNum",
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
    //分页获取砍价商品
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);
      subapi._w.goodsManage.getProductHaggle(this.pageOpitons).then((res) => {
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
        id: "s"
      };
    },
    //删除品牌故事
    delBrandStory(id) {
      this.$confirm("此操作将永久删除该文件, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          subapi._w.contents.delBrandStory({ id }).then((res) => {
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
.brandStory_main {
  padding: 0 14px;
}
</style>
