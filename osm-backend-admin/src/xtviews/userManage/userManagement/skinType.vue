<template>
  <div class="userTitle_main">
    <div class="title">皮肤类型管理</div>
    <xt-table-page
      class="xt_table_page"
      :columns="columns"
      :data="datas"
      :total="total"
      tableTitle="皮肤类型列表"
      :route-data="routeData"
      :buttons-in-row="false"
      :showPageSize="false"
      @on-change="getData"
    >
      <template slot="tableHeaderRight">
        <el-button size="mini" type="primary" @click="addTitle"
          >新增类型</el-button
        >
      </template>
    </xt-table-page>
    <!-- 新增/编辑 -->
    <AddTitle
      ref="addThemeRef"
      :drawDialogOptions="drawDialogOptions"
      :isShowFooter="isShowFooter"
      @on-success="getDatas"
    />
  </div>
</template>

<script>
import subapi from "@/api/subapi";
import XtTablePage from "_c/XtTablePage/index";
import AddTitle from "@/xtcomponents/DrawDialog";
export default {
  components: { XtTablePage, AddTitle },
  data() {
    return {
      total: 0,
      id: "",
      datas: [],
      routeData: { name: "userManage_userManagement_skinType" },
      loading: false, //按钮loading
      contributeDetailDialog: false, //投稿详情弹窗
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
      dialogTitle: "", //弹窗标题
      isShowFooter: false,
      titleOptions: [
        {
          value: 1,
          label: "上线",
        },
        {
          value: 2,
          label: "下线",
        },
      ],
    };
  },
  computed: {
    columns() {
      let arr = [
        {
          title: "类型名称",
          key: "skinTypeName",
          minWidth: 250,
          align: "center",
          searchable: true,
        },
        {
          title: "备注",
          key: "remark",
          width: 220,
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
                props: { size: "mini", type: "text" },
                on: {
                  click: () => {
                    this.delFansSkinType(params.row.id)
                  },
                },
              },
              "删除"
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
                    this.isShowFooter = false;
                    this.$refs.addThemeRef.openDialog({id:params.row.id});
                  },
                },
              },
              "编辑"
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
        title: this.dialogTitle,
        direction: "rtl",
        modal: true, //是否需要遮罩层
        labelPosition: "top",
        fieldList: [
          {
            title: "类型名称",
            fieldType: "input",
            key: "skinTypeName",
            defaults: "",
          },
          {
            title: "备注",
            fieldType: "input",
            key: "remark",
            defaults: "",
          },
        ],
        //校验字段
        fieldRules: {
          skinTypeName: [{ required: true, message: "请输入名称" }]
        },
        menuApi: "userManage",
        submitFun: "addFansSkinType", //提交接口
        detailFun: "getFansSkinTypeDetail", //头衔详情接口
      };
      return obj;
    },
  },
  created() {

  },
  methods: {
    //分页获取用户头衔列表
    getDatas() {
      this.$store.commit('user/SET_TABLELOADING',true)
      subapi._w.userManage.getFansSkinTypeList(this.pageOpitons).then((res) => {
        if (res.err === 0) {
          this.$store.commit('user/SET_TABLELOADING',false)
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
    //删除皮肤类型
    delFansSkinType(id) {
      this.$confirm("此操作将永久删除改类型, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          subapi._w.userManage.delFansSkinType({ id }).then((res) => {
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
    //新增皮肤类型
    addTitle() {
      this.dialogTitle = "新增类型";
      this.isShowFooter = false;
      this.$refs.addThemeRef.openDialog();
    },
  },
};
</script>
<style lang="scss" scoped>
.userTitle_main {
  padding: 0 14px;
}
</style>
