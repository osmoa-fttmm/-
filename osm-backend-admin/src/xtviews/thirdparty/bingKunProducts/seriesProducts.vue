<template>
  <div class="roleManage_main">
    <xt-table-page
      class="xt_table_page"
      :columns="columns"
      :data="datas"
      :total="total"
      tableTitle="系列产品列表"
      :route-data="routeData"
      :buttons-in-row="false"
      :showPageSize="false"
      @on-change="getData"
    >
      <template slot="tableHeaderRight">
        <el-button type="primary" size="mini" @click="addAct"
          >新增系列产品</el-button
        >
      </template>
    </xt-table-page>
    <!-- 新增/编辑 -->
    <TwentyFourAct
      ref="addTwentyFourRef"
      :drawDialogOptions="drawDialogOptions"
      @on-success="getDatas"
    />
  </div>
</template>

<script>
import subapi from "@/api/subapi";
import XtTablePage from "_c/XtTablePage/index";
import TwentyFourAct from "@/xtcomponents/DrawDialog";
import { copyUsername, formatDateTime, exportData } from "@/utils/utils.js";
export default {
  components: { XtTablePage, TwentyFourAct },
  data() {
    return {
      datas: [],
      total: 0,
      dialogTitle: "",
      seriesList: [],
      isShowFooter: false,
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
      routeData: { name: "thirdparty_bingKunProducts_seriesProducts" },
    };
  },
  computed: {
    columns() {
      let arr = [
        {
          title: "系列名",
          key: "seriesName",
          align: "center",
          minWidth: 180,
        },
        {
          title: "系列产品名",
          key: "title",
          align: "center",
          minWidth: 180,
        },
        {
          title: "产品sku",
          key: "sku",
          width: 150,
          align: "center",
        },
        {
          title: "产品图",
          key: "picture",
          align: "center",
          minWidth: 180,
          formatter: function (row) {
            return row.picture
              ? `<img height='80px;' style='display:inline-block;vertical-align: bottom;' src="${row.picture}" />`
              : "暂无";
          },
        },
        {
          title: "状态",
          key: "status",
          width: 120,
          align: "center",
          formatter: function (row) {
            return `<span style="color:${
              row.status == 1 ? "#59C23A" : "#F56C6C"
            }">${row.status == 1 ? "上线" : "下线"}</span>`;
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
                  size: "small",
                  type: "text",
                },
                on: {
                  click: () => {
                    this.$confirm(
                      `确定${
                        params.row.status == "1" ? "下线" : "上线"
                      }该系列产品?`,
                      "提示",
                      {
                        confirmButtonText: "确定",
                        cancelButtonText: "取消",
                        type: "warning",
                        center: true,
                      }
                    ).then(() => {
                      let obj = {
                        id: params.row.id,
                        status: params.row.status == 1 ? 2 : 1,
                      };
                      this.setGameStatus(obj);
                    });
                  },
                },
              },
              params.row.status == 1 ? "下线" : "上线"
            );
            let btn2 = h(
              "el-button",
              {
                props: {
                  size: "mini",
                  type: "text",
                },
                on: {
                  click: () => {
                    this.dialogTitle = "编辑";
                    this.$refs.addTwentyFourRef.openDialog({
                      id: params.row.id,
                    });
                  },
                },
              },
              "编辑"
            );
            let btn3 = h(
              "el-button",
              {
                props: { size: "mini", type: "text" },
                on: {
                  click: () => {
                    this.delActivity(params.row.id);
                  },
                },
              },
              "删除"
            );
            let btn4 = h(
              "el-button",
              {
                props: { size: "mini", type: "text" },
                on: {
                  click: () => {
                    exportData(
                      this,
                      "thirdManage",
                      "exportSeriesProduct",
                      { id: params.row.id },
                      "系列产品销售数据"
                    );
                  },
                },
              },
              "导出销售数据"
            );
            btns = [btn1, btn2, btn3, btn4];
            return h("div", btns);
          },
        },
      ];
      return arr;
    },
    drawDialogOptions() {
      let obj = {
        width: "30%",
        title: this.dialogTitle,
        direction: "rtl",
        modal: true,
        labelPosition: "top",
        fieldList: [
          {
            title: "选择系列",
            fieldType: "select",
            key: "seriesId",
            defaults: "",
            selectOptions: {
              list: this.seriesList,
              multiple: false,
            },
          },
          {
            title: "系列产品名",
            fieldType: "input",
            key: "title",
            defaults: "",
          },
          {
            title: "系列产品sku",
            fieldType: "input",
            key: "sku",
            defaults: "",
          },
          {
            title: "系列产品图(尺寸655*366)",
            fieldType: "pic",
            key: "picture",
            defaults: "",
            picOptions: {
              action: this.$baseUrl + "core/sys/upload",
            },
          },
          {
            title: "系列产品简介",
            fieldType: "richText",
            key: "seriesProductExplain",
            defaults: "",
          },
          {
            title: "*",
            fieldType: "hidden",
            key: "type",
            defaults: "3",
          },
        ],
        //校验字段
        fieldRules: {
          title: [{ required: true, message: "请输入" }],
          seriesId: [{ required: true, message: "请选择" }],
          sku: [{ required: true, message: "请输入" }],
          price: [{ required: true, message: "请输入" }],
        },
        menuApi: "thirdManage",
        submitFun: "addOrUpOfflineProducts", //提交接口
        detailFun: "getOfflineProductsDetails", //banner详情接口
      };
      return obj;
    },
  },
  created() {
    this.getSeriesList();
  },
  methods: {
    //分页获取列表
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);
      subapi._w.thirdManage
        .getOfflineProductPageList(this.pageOpitons)
        .then((res) => {
          if (res.err === 0) {
            this.$store.commit("user/SET_TABLELOADING", false);
            this.datas = res.data.list;
            this.total = res.data.total;
          }
        });
    },
    getSeriesList() {
      subapi._w.thirdManage.getOfflineSeriesList({}).then((res) => {
        if (res.err === 0) {
          let arr = [];
          let rs = res.data.list;
          rs.forEach((ele) => {
            arr.push({
              label: ele.title,
              value: ele.id,
            });
          });
          this.seriesList = arr;
        }
      });
    },
    delActivity(id) {
      this.$confirm("此操作将永久删除该系列产品, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      }).then(() => {
        subapi._w.thirdManage
          .delOfflineProducts({
            id,
          })
          .then((res) => {
            if (res.err === 0) {
              this.$message.success(res.msg);
              this.getDatas();
            } else {
              this.$message.error(res.msg);
            }
          });
      });
    },
    getData(val) {
      if (val) {
        this.pageOpitons = val;
        this.pageOpitons.type = 3;
        this.getDatas();
      }
    },
    //上下线活动
    setGameStatus(obj) {
      subapi._w.thirdManage
        .setOnlineOrOfflineOfflineProducts(obj)
        .then((res) => {
          if (res.err === 0) {
            this.$message.success(res.msg);
            this.getDatas();
          } else {
            this.$message.error(res.msg);
          }
        });
    },
    // 新增活动
    addAct() {
      this.dialogTitle = "新增";
      this.$refs.addTwentyFourRef.openDialog();
    },
    copyUsername,
    formatDateTime,
  },
};
</script>
<style lang="scss" scoped>
.roleManage_main {
  padding: 20px 14px 0;
}
</style>
