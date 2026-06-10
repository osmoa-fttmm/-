/**
  导购报表
 */
<template>
  <div class="todoList_main">
    <div class="title">导购管理</div>
    <xt-table-page
      class="xt_table_page"
      :columns="columns"
      :data="datas"
      :total="total"
      tableTitle="导购列表"
      :route-data="routeData"
      :buttons-in-row="false"
      exportUrl="storeManage.exportClerk,导购报表"
      :showPageSize="false"
      @on-change="getData"
    >
      <!-- <template slot="tableHeaderRight">
        <el-button size="mini" type="primary" @click="addGuide"
          >新增虚拟门店导购</el-button
        >
      </template> -->
    </xt-table-page>
    <AddGuide
      ref="guideRef"
      :drawDialogOptions="drawDialogOptions"
      :isShowFooter="isShowFooter"
      @on-success="getDatas"
    />
    <!-- 迁移门店 -->
    <MoveStore
      ref="moveStoreRef"
      :dialogData="dialogData"
      @on-success="getDatas"
    />
  </div>
</template>

<script>
import subapi from "@/api/subapi";
import XtTablePage from "_c/XtTablePage/index";
import AddGuide from "@/xtcomponents/DrawDialog";
import MoveStore from "./moveStore.vue";
export default {
  components: { XtTablePage, AddGuide, MoveStore },
  data() {
    return {
      total: 0,
      id: "",
      datas: [],
      routeData: { name: "storeManage_shoppingGuideReport_index" },
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
      dialogData: {},
      dialogTitle: "新增虚拟门店导购",
      isShowFooter: false,
      virtualStoreList: [], //虚拟门店列表
      editAble: false,
    };
  },
  computed: {
    columns() {
      let arr = [
        {
          title: "姓名",
          key: "name",
          width: 250,
          align: "center",
          searchable: true,
        },
        {
          title: "状态",
          key: "status",
          align: "center",
          searchable: true,
          formatter: function (row) {
            return row.status == 0 ? "关闭" : "正常";
          },
          textColor: function (row) {
            if (row.status == 1) {
              return "#59C23A";
            } else if (row.status == 0) {
              return "#F56C6C";
            }
          },
          selectlist: [
            {
              name: "关闭",
              value: "0",
            },
            {
              name: "正常",
              value: "1",
            },
          ],
        },
        {
          title: "门店名称",
          key: "storeName",
          minWidth: 180,
          align: "center",
          searchable: false,
        },
        {
          title: "门店ID",
          key: "shopId",
          width: 180,
          align: "center",
          searchable: true,
        },
        {
          title: "联系电话",
          key: "telephone",
          minWidth: 180,
          align: "center",
          searchable: true,
        },
        // {
        //   title: "操作",
        //   key: "handleBtn",
        //   width: 160,
        //   align: "center",
        //   render: (h, params) => {
        //     let btns = [];
        //     let btn1 = h(
        //       "el-button",
        //       {
        //         props: {
        //           size: "mini",
        //           type: "text",
        //           // disabled: params.row.type == 1 || params.row.status == 0,
        //         },
        //         on: {
        //           click: () => {
        //             // if (params.row.type == 1 || params.row.status == 0) return;
        //             this.dialogTitle = "编辑虚拟门店导购";
        //             this.editAble = true;
        //             this.isShowFooter = false;
        //             this.$refs.guideRef.openDialog(params.row);
        //           },
        //         },
        //       },
        //       "编辑"
        //     );
        //     let btn2 = h(
        //       "el-button",
        //       {
        //         props: {
        //           size: "mini",
        //           type: "text",
        //           // disabled: params.row.type == 1 || params.row.status == 0,
        //         },
        //         on: {
        //           click: () => {
        //             // if (params.row.type == 1 || params.row.status == 0) return;
        //             this.delClerk(params.row.id);
        //           },
        //         },
        //       },
        //       "解绑"
        //     );
        //     let btn3 = h(
        //       "el-button",
        //       {
        //         props: {
        //           size: "mini",
        //           type: "text",
        //         },
        //         on: {
        //           click: () => {
        //             this.dialogData = params.row;
        //             this.$refs.moveStoreRef.openDialog(params.row.id);
        //           },
        //         },
        //       },
        //       "迁移门店"
        //     );
        //     btns = [btn1, btn2, btn3];
        //     return h("div", btns);
        //   },
        // },
      ];
      return arr;
    },
    // 弹窗表单配置
    drawDialogOptions() {
      let obj = {
        width: "30%",
        title: this.dialogTitle,
        direction: "rtl",
        modal: true, //是否需要遮罩层
        labelPosition: "top",
        fieldList: [
          {
            title: "导购姓名",
            fieldType: "input",
            key: "name",
            defaults: "",
          },
          {
            title: "虚拟门店",
            fieldType: "select",
            key: "shopId",
            defaults: "",
            selectOptions: {
              list: this.virtualStoreList,
              multiple: false,
            },
            editAble: this.editAble, //是否可编辑
          },
          {
            title: "导购电话",
            fieldType: "input",
            key: "telephone",
            defaults: "",
            editAble: this.editAble,
          },
          {
            title: "状态",
            fieldType: "hidden",
            key: "status",
            defaults: 1,
          },
          {
            title: "类型",
            fieldType: "hidden",
            key: "type",
            defaults: "2",
          },
        ],
        //校验字段
        fieldRules: {
          name: [{ required: true, message: "请输入标签名称" }],
          shopId: [{ required: true, message: "请选择虚拟门店" }],
          telephone: [{ required: true, message: "请输入导购电话" }],
        },
        menuApi: "storeManage",
        submitFun: "addOrUpClerk", //提交接口
        detailFun: "getClerkDetails", //详情接口
      };
      return obj;
    },
  },
  created() {
    this.getVirtualStore();
  },
  methods: {
    //分页获取导购列表
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);
      subapi._w.storeManage.getClerkPageList(this.pageOpitons).then((res) => {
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
    // 获取虚拟门店列表
    getVirtualStore() {
      subapi._w.storeManage
        .getSelectStoreList({
          type: 2,
        })
        .then((res) => {
          if (res.err === 0) {
            let arr = [];
            let rs = res.data.list;
            rs.forEach((ele) => {
              arr.push({ label: ele.name, value: Number(ele.relationId) });
            });
            this.virtualStoreList = arr;
          }
        });
    },
    // 解绑虚拟导购
    delClerk(id) {
      this.$confirm("确定解绑该虚拟导购?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          subapi._w.storeManage.delClerk({ id }).then((res) => {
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
    async ceshi() {
      await new Promise((resolve, reject) => {
        setTimeout(() => {
          resolve(console.log(1111));
        }, 100);
      });
      console.log(2222);
    },
    addGuide() {
      this.dialogTitle = "新增虚拟门店导购";
      this.editAble = false;
      this.isShowFooter = false;
      this.$refs.guideRef.openDialog();
    },
  },
};
</script>
<style lang="scss" scoped>
.todoList_main {
  padding: 0 14px;
}
</style>