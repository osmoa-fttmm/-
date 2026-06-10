/**
  商品分类
 */
<template>
  <div class="logo_main">
    <div class="title">商品分类管理</div>
    <xt-table-page
      class="xt_table_page"
      :columns="columns"
      :data="datas"
      :total="total"
      tableTitle="商品分类列表"
      :route-data="routeData"
      :buttons-in-row="false"
      :showPageSize="false"
      @on-change="getData"
    >
      <template slot="tableHeaderRight">
        <el-button size="mini" type="primary" @click="addGoods"
          >新增商品分类</el-button
        >
      </template>
    </xt-table-page>
    <!-- 新增商品分类 -->
    <CommonForm
      ref="addGoodsSortRef"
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
  name: "GoodsSort",
  data() {
    return {
      total: 0,
      id: "",
      datas: [],
      routeData: { name: "commodityLibrary_goodsSort_index" },
      dialogTitle: "",
      isShowFooter: false,
    };
  },
  computed: {
    columns() {
      let arr = [
        {
          title: "分类名称",
          key: "sortName",
          minWidth: 200,
          align: "center",
          searchable: true,
        },
        {
          title: "排序",
          key: "sort",
          minWidth: 180,
          align: "center",
        },
        {
          title: "备注",
          key: "remark",
          width: 200,
          align: "center",
          formatter: function (row) {
            return row.remark ? row.remark : "暂无";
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
                    this.dialogTitle = "编辑";
                    this.$refs.addGoodsSortRef.openDialog(params.row);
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
                    this.delGoodsSort(params.row.id);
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
        width: "700px",
        title: this.dialogTitle,
        labelPosition: "top",
        fieldList: [
          {
            title: "分类名称",
            fieldType: "input",
            key: "sortName",
            defaults: "",
          },
          {
            title: "排序",
            fieldType: "input",
            key: "sort",
            defaults: "",
          },
          {
            title: "备注",
            fieldType: "textarea",
            key: "remark",
            defaults: "",
          },
        ],
        //校验字段
        fieldRules: {
          sortName: [
            { required: true, message: "请输入分类名称", trigger: "blur" },
          ],
          sort: [{ required: true, message: "请输入排序", trigger: "blur" }],
        },
        menuApi: "goodsManage",
        submitFun: "addOrUpGoodsSort",
        detailFun: "getGoodsSortDetail",
      };
      return obj;
    },
  },
  created() {},
  methods: {
    //分页获取商品分类列表
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);
      subapi._w.goodsManage.getGoodsSortList(this.pageOpitons).then((res) => {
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
    //删除商品分类
    delGoodsSort(id) {
      this.$confirm("此操作将永久删除该分类, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          subapi._w.goodsManage.delGoodsSort({ id }).then((res) => {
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
    addGoods() {
      this.dialogTitle = "新增商品分类";
      this.$refs.addGoodsSortRef.openDialog();
    },
  },
};
</script>
<style lang="scss" scoped>
.logo_main {
  padding: 0 14px;
}
</style>
