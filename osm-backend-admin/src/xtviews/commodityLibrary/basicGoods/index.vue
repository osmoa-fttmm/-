/**
  基础商品
 */
<template>
  <div class="logo_main">
    <div class="title">基础商品管理</div>
    <xt-table-page
      class="xt_table_page"
      :columns="columns"
      :data="datas"
      :total="total"
      tableTitle="基础商品列表"
      :route-data="routeData"
      :buttons-in-row="false"
      :showPageSize="false"
      @on-change="getData"
    >
      <template slot="tableHeaderRight">
        <el-button size="mini" type="primary" @click="addGoods"
          >新增基础商品</el-button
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
import CommonForm from "_c/AddManuscriptDialog/index";
import XtTablePage from "_c/XtTablePage/index";
export default {
  components: { XtTablePage, CommonForm },
  name: "BasicGoods",
  data() {
    return {
      total: 0,
      id: "",
      datas: [],
      routeData: { name: "commodityLibrary_basicGoods_index" },
      dialogTitle: "",
      isShowFooter: false,
    };
  },
  computed: {
    columns() {
      let arr = [
        {
          title: "商品名称",
          key: "productName",
          minWidth: 200,
          align: "center",
          searchable: true,
        },
        {
          title: "商品SKU",
          key: "sku",
          width: 180,
          align: "center",
          searchable: true,
        },
        {
          title: "封面图",
          key: "productCover",
          width: 150,
          align: "center",
          formatter: function (row) {
            return `<img loading="lazy" height='60px' style="display: inline-block;vertical-align: middle;" src="${row.productCover}" />`;
          },
        },
        {
          title: "产品简介",
          key: "productIntro",
          minWidth: 200,
          align: "center",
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
                    this.delProductBase(params.row.id);
                  },
                },
              },
              "删除"
            );
            btns = [btn1, btn2];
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
            title: "商品名称",
            fieldType: "input",
            key: "productName",
            defaults: "",
          },
          {
            title: "商品SKU",
            fieldType: "input",
            key: "sku",
            defaults: "",
          },
          {
            title: "商品简介",
            fieldType: "textarea",
            key: "productIntro",
            defaults: "",
          },
          {
            title: "商品封面图 (尺寸335*329)",
            fieldType: "pic",
            key: "productCover",
            defaults: "",
            picOptions: {
              action: this.$baseUrl + "core/sys/upload",
            },
          },
          {
            title: "商品展示图 (尺寸500*750)",
            fieldType: "pics",
            key: "productPicture",
            defaults: [],
            picOptions: {
              action: this.$baseUrl + "core/sys/upload",
              limit: 9,
              isShowDel: false,
            },
          },
          {
            title: "是否需要填写地址",
            fieldType: "radio",
            key: "isFillInAddress",
            defaults: "2",
            radioOptions: [
              {
                name: "是",
                label: '1',
              },
              {
                name: "否",
                label: '2',
              },
            ],
          },
          {
            title: "商品详情",
            fieldType: "richText",
            key: "productDetail",
            defaults: "",
          },
        ],
        //校验字段
        fieldRules: {
          productCover: [
            { required: true, message: "请上传商品封面图", trigger: "change" },
          ],
          productPicture: [
            { required: true, message: "请上传商品展示图", trigger: "change" },
          ],
          productName: [
            { required: true, message: "请输入产品名称", trigger: "blur" },
          ],
          sku: [{ required: true, message: "请输入商品SKU", trigger: "blur" }],
          productIntro: [
            { required: true, message: "请输入商品简介", trigger: "blur" },
          ],
          // productDetail: [
          //   { required: true, message: "请输入商品详情", trigger: "blur" },
          // ],
        },
        menuApi: "goodsManage",
        submitFun: "addOrUpProductBase",
        detailFun: "getProductBaseDetail",
      };
      return obj;
    },
  },
  created() {},
  methods: {
    //分页获取基础商品列表
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);
      subapi._w.goodsManage.getProductBase(this.pageOpitons).then((res) => {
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
    delProductBase(id) {
      this.$confirm("此操作将永久删除该商品, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          subapi._w.goodsManage.delProductBase({ id }).then((res) => {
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
    //设置Logo上下线
    setOnlineOrOffline(obj) {
      subapi._w.logoManage.setLogoStatus(obj).then((res) => {
        if (res.err === 0) {
          this.$message.success(res.msg);
          this.getDatas();
        } else {
          this.$message.error(res.msg);
        }
      });
    },
    addGoods() {
      this.dialogTitle = "新增基础商品";
      this.$refs.addBasicGoodsRef.openDialog();
    },
  },
};
</script>
<style lang="scss" scoped>
.logo_main {
  padding: 0 14px;
}
</style>
