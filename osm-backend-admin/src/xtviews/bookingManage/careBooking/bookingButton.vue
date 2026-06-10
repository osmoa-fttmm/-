<template>
  <div class="roleManage_main">
    <xt-table-page
      class="xt_table_page"
      :columns="columns"
      :data="datas"
      :total="total"
      tableTitle="按钮千人千面列表"
      :route-data="routeData"
      :buttons-in-row="false"
      :showPageSize="false"
      @on-change="getData"
    >
      <template slot="tableHeaderRight">
        <el-button type="primary" size="mini" @click="addConfig"
          >新增</el-button
        >
      </template>
    </xt-table-page>
    <!-- 新增/编辑 -->
    <AddConfig
      ref="addConfigRef"
      :drawDialogOptions="drawDialogOptions"
      :isShowFooter="isShowFooter"
      @on-success="getDatas"
    />
  </div>
</template>

<script>
import subapi from "@/api/subapi";
import XtTablePage from "_c/XtTablePage/index";
import AddConfig from "@/xtcomponents/DrawDialog";
export default {
  components: { XtTablePage, AddConfig },
  data() {
    return {
      total: 0,
      id: "",
      datas: [],
      routeData: { name: "bookingManage_careBooking_bookingButton" },
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
      templateList: [],
      isShowFooter: false,
    };
  },
  computed: {
    columns() {
      let arr = [
        {
          title: "小程序端按钮名称",
          key: "buttonName",
          align: "center",
          minWidth: 200,
        },
        {
          title: "千人千面模板ID",
          key: "templateId",
          minWidth: 180,
          align: "center",
        },
        {
          title: "千人千面模板名称",
          key: "templateName",
          minWidth: 150,
          align: "center",
        },
        {
          title: "操作",
          key: "handleBtn",
          width: 120,
          align: "center",
          render: (h, params) => {
            let btns = [];
            let btn1 = h(
              "el-button",
              {
                props: { size: "small", type: "text" },
                on: {
                  click: () => {
                    this.$refs.addConfigRef.openDialog({ id: params.row.id });
                  },
                },
              },
              "编辑"
            );
            let btn2 = h(
              "el-button",
              {
                props: { size: "small", type: "text" },
                on: {
                  click: () => {
                    this.delNewOrderButton(params.row.id);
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
    drawDialogOptions() {
      let obj = {
        width: "30%",
        title: "预约千人千面",
        direction: "rtl",
        modal: true,
        labelPosition: "top",
        fieldList: [
          {
            title: "小程序端按钮名称",
            fieldType: "input",
            key: "buttonName",
            defaults: "",
          },
          {
            title: "千人千面模板名称",
            fieldType: "temSelect",
            key: "templateId",
            selectOptions: {
              list: this.templateList,
            },
            defaults: "",
          },
          {
            title: "**",
            fieldType: "hidden",
            key: "type",
            defaults: 2,
          },
        ],
        //校验字段
        fieldRules: {
          templateId: [{ required: true, message: "请选择千人千面模板" }],
          title: [{ required: true, message: "请输入小程序端按钮名称" }],
        },
        menuApi: "bookingManage",
        submitFun: "addOrUpNewOrderButton", //提交接口
        detailFun: "getDetailsNewOrderButton", //banner详情接口
      };
      return obj;
    },
  },
  created() {
    this.getListTemplate();
  },
  methods: {
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);
      subapi._w.bookingManage
        .getPageListNewOrderButton(this.pageOpitons)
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
        this.pageOpitons.type = 2;
        this.getDatas();
      }
    },
    delNewOrderButton(id) {
      this.$confirm("此操作将永久删除该配置?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          subapi._w.bookingManage.delNewOrderButton({ id }).then((res) => {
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
    addConfig() {
      this.$refs.addConfigRef.openDialog();
    },
    //获取千人千面模板
    getListTemplate() {
      subapi._w.templateManage.getListTemplate({}).then((res) => {
        if (res.err === 0) {
          let arr = [];
          let rs = res.data.list;
          rs.forEach((ele) => {
            arr.push({
              label: ele.templateName,
              value: ele.id,
            });
          });
          this.templateList = arr;
        }
      });
    },
    //删除奖品
    delPrizeInformation(id) {
      this.$confirm("此操作将永久删除该奖品, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          subapi._w.distributionManage
            .delDistributionGoods({ id })
            .then((res) => {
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
.roleManage_main {
  padding: 14px 14px 0;
}
</style>
