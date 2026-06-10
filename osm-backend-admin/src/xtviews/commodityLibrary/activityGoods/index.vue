/**
  活动商品
 */
<template>
  <div class="logo_main">
    <div class="title">活动商品管理</div>
    <xt-table-page
      class="xt_table_page"
      :columns="columns"
      :data="datas"
      :total="total"
      tableTitle="活动商品列表"
      :route-data="routeData"
      :buttons-in-row="false"
      :showPageSize="false"
      @on-change="getData"
    >
      <template slot="tableHeaderRight">
        <el-button size="mini" type="primary" @click="goGoodsSorts"
          >活动商品分类</el-button
        >
        <el-button size="mini" type="primary" @click="addGoods"
          >新增活动商品</el-button
        >
      </template>
    </xt-table-page>
    <!-- 新增基础商品 -->
    <AddActGoods
      ref="addBasicGoodsRef"
      :title="dialogTitle"
      @on-success="getDatas"
    />
  </div>
</template>

<script>
import subapi from "@/api/subapi";
import AddActGoods from "./addActGoods.vue";
import XtTablePage from "_c/XtTablePage/index";
import { openPage, copyUsername } from "@/utils/utils.js";
import { ActivityType } from "@/utils/formatterConfig";
export default {
  components: { XtTablePage, AddActGoods },
  name: "ActivityGoods",
  data() {
    return {
      total: 0,
      id: "",
      datas: [],
      activityList: [],
      productsList: [],
      routeData: { name: "commodityLibrary_activityGoods_index" },
      dialogTitle: "",
      isShowFooter: false,
    };
  },
  computed: {
    columns() {
      let arr = [
        {
          title: "活动名称",
          key: "activityName",
          minWidth: 200,
          align: "center",
          searchable: true,
        },
        {
          title: "活动类型",
          key: "type",
          width: 120,
          align: "center",
          searchable: true,
          formatter: function (row) {
            return ActivityType[row.type];
          },
          selectlist: [
            {
              name: "砍价",
              value: 6,
            },
            {
              name: "拼团",
              value: 7,
            },
            {
              name: "盲盒",
              value: 8,
            },
          ],
        },
        {
          title: "商品名称",
          key: "productName",
          minWidth: 200,
          align: "center",
        },
        {
          title: "活动商品库存",
          key: "stockNum",
          width: 150,
          align: "center",
          sortable: true,
        },
        {
          title: "活动商品排序",
          key: "sortNum",
          width: 150,
          align: "center",
          sortable: true,
        },
        {
          title: "中奖概率(分母为百万)",
          key: "percent",
          width: 170,
          align: "center",
          formatter: function (row) {
            if (row.type == 8) {
              return row.percent ? row.percent : "无";
            } else {
              return "无";
            }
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
                props: {
                  size: "mini",
                  type: "text",
                },
                on: {
                  click: () => {
                    this.dialogTitle = "编辑商品";
                    this.$refs.addBasicGoodsRef.openDialog(params.row);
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
                    this.delActivitySub(params.row.id);
                  },
                },
              },
              "删除"
            );
            let btn3 = h(
              "el-button",
              {
                style: {
                  display: params.row.type == 7 ? "inline-block" : "none",
                },
                props: { size: "mini", type: "text" },
                on: {
                  click: () => {
                    let str = `/saleAct/pages/collage/details/index?id=${params.row.productId}&activityId=${params.row.activityId}`;
                    this.copyUsername(str);
                  },
                },
              },
              "复制链接"
            );
            btns = [btn1, btn2, btn3];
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
        title: this.dialogTitle,
        labelPosition: "top",
        fieldList: [
          {
            title: "活动名称",
            fieldType: "select",
            key: "activityId",
            defaults: "",
            selectOptions: {
              list: this.activityList,
              multiple: false,
            },
          },
          {
            title: "商品名称",
            fieldType: "select",
            key: "productId",
            defaults: "",
            selectOptions: {
              list: this.productsList,
              multiple: false,
            },
          },
          {
            title: "活动商品库存",
            fieldType: "input",
            key: "stockNum",
            defaults: "",
          },
          {
            title: "活动商品排序",
            fieldType: "input",
            key: "sortNum",
            defaults: "",
          },
        ],
        //校验字段
        fieldRules: {
          productId: [
            { required: true, message: "请选择商品", trigger: "change" },
          ],
          activityId: [
            { required: true, message: "请选择活动", trigger: "change" },
          ],
          stockNum: [
            {
              required: true,
              validator: (rule, value, callback) => {
                if (/^(?:[1-9]\d*)$/.test(value) == false) {
                  callback(new Error("请输入正整数"));
                } else {
                  callback();
                }
              },
              trigger: "change",
            },
          ],
        },
        menuApi: "goodsManage",
        submitFun: "addOrUpActivitySub",
        detailFun: "getActivitySubDetail",
      };
      return obj;
    },
  },
  created() {},
  methods: {
    //分页获取活动商品列表
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);
      subapi._w.goodsManage.getActivitySub(this.pageOpitons).then((res) => {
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
    //删除商品
    delActivitySub(id) {
      this.$confirm("此操作将永久删除该活动商品, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          subapi._w.goodsManage.delActivitySub({ id }).then((res) => {
            if (res.err === 0) {
              this.$message.success(res.msg);
              this.getDatas();
            } else {
              this.$message.error(res.msg);
            }
          });
        })
        .catch(() => {
          this.$message({
            type: "info",
            message: "已取消",
          });
        });
    },
    goGoodsSorts() {
      let vm = this;
      openPage(vm, "commodityLibrary_goodsSort_index");
    },
    addGoods() {
      this.dialogTitle = "新增活动商品";
      this.$refs.addBasicGoodsRef.openDialog();
    },
    copyUsername,
  },
};
</script>
<style lang="scss" scoped>
.logo_main {
  padding: 0 14px;
}
</style>
