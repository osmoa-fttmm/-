<template>
  <div class="logo_main">
    <div class="title">24好玩商品管理</div>
    <xt-table-page
      class="xt_table_page"
      :columns="columns"
      :data="datas"
      :total="total"
      tableTitle="24好玩商品列表"
      :route-data="routeData"
      :buttons-in-row="false"
      :showPageSize="false"
      @on-change="getData"
    >
      <template slot="tableHeaderRight">
        <el-button size="mini" type="primary" @click="addGoods"
          >新增24好玩商品</el-button
        >
      </template>
    </xt-table-page>
    <!-- 新增基础商品 -->
    <CommonForm
      ref="addBasicGoodsRef"
      :dialogOptions="dialogOptions"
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
import CommonForm from "_c/AddManuscriptDialog/index";
export default {
  components: { XtTablePage, AddActGoods, CommonForm },
  name: "tweHoursGoods",
  data() {
    return {
      total: 0,
      id: "",
      datas: [],
      activityList: [],
      productsList: [],
      routeData: { name: "commodityLibrary_tweHoursGoods_index" },
      dialogTitle: "",
      isShowFooter: false,
    };
  },
  computed: {
    columns() {
      let arr = [
        {
          title: "游戏名称",
          key: "funName",
          minWidth: 200,
          align: "center",
        },
        {
          title: "商品名称",
          key: "name",
          minWidth: 200,
          align: "center",
          searchable: true,
        },
        {
          title: "商品SKU",
          key: "sku",
          width: 120,
          align: "center",
        },
        {
          title: "商品预设总库存",
          key: "num",
          width: 200,
          align: "center",
          sortable: true,
        },
        {
          title: "已发放数量",
          key: "numImage",
          width: 200,
          align: "center",
          sortable: true,
        },
        {
          title: "剩余数量",
          key: "surplusCount",
          width: 200,
          align: "center",
          sortable: true,
        },
        {
          title: "商品封面图",
          key: "coverImage",
          width: 160,
          align: "center",
          formatter: function (row) {
            return `<img loading="lazy" width='100%' src="${row.coverImage}" />`;
          },
        },
        {
          title: "状态",
          key: "status",
          align: "center",
          textColor: function (row) {
            // 上线
            if (row.status == 1) {
              return "#59C23A";
            } else if (row.status == 2) {
              //下线
              return "#E6A23C";
            }
          },
          formatter: function (row) {
            return row.status == 1 ? "发布" : "不发布";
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
            title: "游戏名称",
            fieldType: "select",
            key: "funId",
            defaults: "",
            selectOptions: {
              list: this.activityList,
              multiple: false,
            },
          },
          {
            title: "商品名称",
            fieldType: "input",
            key: "name",
            defaults: "",
          },
          {
            title: "商品SKU",
            fieldType: "input",
            key: "sku",
            defaults: "",
          },
          {
            title: "商品封面图 (尺寸335*329)",
            fieldType: "pic",
            key: "coverImage",
            defaults: "",
            picOptions: {
              action: this.$baseUrl + "core/sys/upload",
            },
          },
          {
            title: "商品详情",
            fieldType: "richText",
            key: "des",
            defaults: "",
          },
          {
            title: "商品预设总库存",
            fieldType: "input",
            key: "num",
            defaults: "",
          },
          {
            title: "是否发布",
            fieldType: "radio",
            key: "status",
            defaults: "",
            radioOptions: [
              {
                name: "发布",
                label: "1",
              },
              {
                name: "不发布",
                label: "2",
              },
            ],
          },
        ],
        //校验字段
        fieldRules: {
          coverImage: [
            { required: true, message: "请上传商品封面图", trigger: "change" },
          ],
          status: [
            { required: true, message: "请选择是否发布", trigger: "change" },
          ],
          name: [
            { required: true, message: "请输入商品名称", trigger: "blur" },
          ],
          sku: [{ required: true, message: "请输入商品SKU", trigger: "blur" }],
          num: [
            {
              required: true,
              message: "请输入商品预设总库存",
              trigger: "blur",
            },
          ],
          // des: [
          //   { required: true, message: "请输入商品详情", trigger: "blur" },
          // ],
          // productDetail: [
          //   { required: true, message: "请输入商品详情", trigger: "blur" },
          // ],
        },
        menuApi: "goodsManage",
        submitFun: "addOrUpFunGift",
        detailFun: "getFunGiftDetail",
      };
      return obj;
    },
  },
  created() {
    this.getFunGiftSortListAll();
  },
  methods: {
    //分页获取活动商品列表
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);
      subapi._w.goodsManage.getFunGiftSortList(this.pageOpitons).then((res) => {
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
      this.$confirm("此操作将永久删除该商品, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          subapi._w.goodsManage.delFunGift({ id }).then((res) => {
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
    getFunGiftSortListAll() {
      subapi._w.goodsManage.getFunGiftSortListAll({}).then((res) => {
        if (res.err === 0) {
          var arr = [];
          if (res.data && res.data.list) {
            res.data.list.forEach((el) => {
              arr.push({
                label: el.gameTitle,
                value: el.id,
              });
            });
          }
          this.activityList = arr;
        }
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
