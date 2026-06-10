/**
 * 产品配置
 */
<template>
  <div class="userTag_main" v-if="isAdd && isDetail && isEdit ">
    <div class="title">关联产品管理</div>
    <xt-table-page
      class="xt_table_page"
      :columns="columns"
      :data="datas"
      :total="total"
      tableTitle="产品列表"
      :route-data="routeData"
      :buttons-in-row="false"
      :showPageSize="false"
      @on-change="getData"
    >
      <template slot="tableHeaderRight">
        <el-button size="mini" type="primary" icon="el-icon-circle-plus" @click="AddProducts"
          >新增产品</el-button
        >
      </template>
    </xt-table-page>
  </div>
  <AddProduct :actParams="actParams" @closeForm="isAdd = true" v-else-if="!isAdd" />
  <EditProduct :actParams="actParams" @closeForm="isEdit = true"  v-else-if="!isEdit"/> 
  <DetailProduct :actParams="actParams" @closeForm="isDetail = true"  v-else-if="!isDetail"/> 
</template>

<script>
import subapi from "@/api/subapi";
import XtTablePage from "_c/XtTablePage/index";
import { formatDateTime } from "@/utils/utils.js";
import AddProduct from "./addProduct.vue";
import EditProduct from "./editProduct.vue";
import DetailProduct from "./detailProduct.vue";
export default {
  components: { XtTablePage,AddProduct,EditProduct,DetailProduct},
  data() {
    return {
      total: 0,
      id: "",
      datas: [],
      loadingUrlShort: false,
      autoReplyList: {},
      isShowFooter: false,
      routeData: { name: "skinTest_skinTestProductConfig_index" },
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
      dialogTitle: "",
      loading: false,
      isAdd: true,
      actParams: {
        id: "",
      },
      isDetail: true,
      isEdit: true,
      selectedList: [],
    };
    
  },
  computed: {
    columns() {
      let arr = [
        {
          title: "产品名称",
          key: "productName",
          minWidth: 180,
          align: "center",
          link: true,
          searchable: true,
          eventHandler: (e) => {
            this.isDetail = false;
            this.actParams = {
              id: e.id,
            };
            
          },
        },
        {
          title: "产品功效",
          key: "productSubName",
          minWidth: 180,
          align: "center",
          formatter: function (row) {
            return `<span>${row.productSubName ? row.productSubName : "-"}</span>`;
          },
        },
        {  
          title: "产品图",  
          key: "productPicture",  
          minWidth: 180,  
          align: "center", // 这个属性可能不会影响图片本身的对齐，但它会尝试将单元格内容居中  
          formatter: function (row) {  
            // 添加一个包裹元素，并设置样式使图片水平居中  
            return `<div style='display: flex; justify-content: center; align-items: center; height: 100%;'>  
                      <img style='max-height: 100px; object-fit: contain;' src="${row.productPicture}"/>  
                    </div>`;  
          },  
        },
        {
          title: "千人千面模板",
          key: "templateName",
          minWidth: 180,
          align: "center",
          formatter: function (row) {
            return `<span>${row.templateName ? row.templateName : "-"}</span>`;
          },
        },
        {
          title: "产品链接",
          key: "productLink",
          minWidth: 180,
          align: "center",
          formatter: function (row) {
            return `<span>${row.productLink? row.productLink : "无"}</span>`;
          },
        },
        {
          title: "创建时间",
          key: "createAt",
          minWidth: 180,
          align: "center",
          formatter: function (row) {
            return formatDateTime(row.createAt);
          },
        },
        {
          title: "备注",
          key: "remark",
          minWidth: 180,
          align: "center",
          formatter: function (row) {
            return `<span>${row.remark ? row.remark : "-"}</span>`;
          },
        },
        {
          title: "操作",
          key: "handleBtn",
          minWidth: 300,
          align: "center",
          render: (h, params) => {
            let btns = [];

            let btn2 = h(
              "el-button",
              {
                props: {
                  size: "mini",
                  type: "primary",
                  icon: "el-icon-edit",
                  plain: true,
                  round: true,
                },
                on: {
                  click: () => {
                    this.editProduct(params.row.id);
            
                  },
                },
              },
              "编辑产品"
            );
            let btn3 = h(
              "el-button",
              {
                props: {
                  size: "mini",
                  type: "danger",
                  icon: "el-icon-delete",
                  plain: true,
                  round: true,
                },
                on: {
                  click: () => {
                    this.delProduct(params.row.id);
                  },
                },
              },
              "删除"
            );
            btns = [ btn2,btn3];
            return h("div", btns);
          },
        },
      ];
      return arr;
    },
  },
  created() {
    // this.getListTemplate();
  },
  methods: {
    //分页获取规格列表
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);
      subapi._w.skinTestManage.getProductPageList(this.pageOpitons).then((res) => {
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
    selectChange(val) {
      let arr = [];
      if (val.length > 0) {
        val.forEach((ele) => {
  
          arr.push(ele.id);
        });
      }
      this.selectedList = arr;
      console.log(this.selectedList);
    },
    //删除产品
    delProduct(id) {
      this.$confirm("是否删除该产品, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          subapi._w.skinTestManage.delProduct({ id }).then((res) => {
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

    //新增产品
    AddProducts() {
      this.isAdd = false;
      this.actParams = {
        id: "s",
      };
    },
    editProduct(id) {
      this.isEdit = false;
      this.actParams = {
        id: id,
      };
    },
    closeForm(ref) {
      this.$refs[ref].resetFields();
    },
    formatDateTime,
  },
};
</script>
<style lang="scss" scoped>
.userTag_main {
  padding: 0 14px;
}
</style>
