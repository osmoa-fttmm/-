/**
  稿件标签管理
 */
<template>
  <div class="userTitle_main">
    <div class="title">稿件标签管理</div>
    <xt-table-page class="xt_table_page" :columns="columns" :data="datas" :total="total" tableTitle="稿件标签管理列表"
      :route-data="routeData" :buttons-in-row="false" :showPageSize="false" @on-change="getData">
      <template slot="tableHeaderRight">
        <el-button size="mini" type="primary" @click="addTitle">新增标签</el-button>
      </template>
    </xt-table-page>
    <!-- 新增/编辑 -->
    <AddTitle ref="addThemeRef" :drawDialogOptions="drawDialogOptions" :isShowFooter="isShowFooter"
      @on-success="getDatas" />
  </div>
</template>

<script>
import subapi from "@/api/subapi";
import XtTablePage from "_c/XtTablePage/index";
import AddTitle from "@/xtcomponents/DrawDialog";
import { ThemeType } from "@/utils/formatterConfig";
export default {
  components: { XtTablePage, AddTitle },
  data() {
    return {
      total: 0,
      id: "",
      datas: [],
      routeData: { name: "tagManage_contributeKinds_index" },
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
          title: "主题名称",
          key: "themeName",
          minWidth: 250,
          align: "center",
          searchable: false,
          link: true,
          eventHandler: (e) => {
            this.isShowFooter = true;
            this.dialogTitle = "稿件标签详情";
            this.$refs.addThemeRef.openDialog(e);
          },
        },
        {
          title: "标签类型",
          key: "themeType",
          width: 180,
          align: "center",
          searchable: false,
          formatter: function (row) {
            return  `<span class="el-tag el-tag--info el-tag--medium el-tag--plain">${ThemeType[row.themeType]}</span>`
          },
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
                    this.deleteTheme(params.row.id)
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
                    this.dialogTitle = "编辑稿件标签";
                    this.isShowFooter = false;
                    this.$refs.addThemeRef.openDialog(params.row);
                  },
                },
              },
              "编辑"
            );
            btns = [btn2, btn1];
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
            title: "名称",
            fieldType: "input",
            key: "themeName",
            defaults: "",
          },
          {
            title: "标签所属类型",
            fieldType: "select",
            key: "themeType",
            defaults: "",
            selectOptions: {
              list: [
                {
                  label: "产品种草",
                  value: "1",
                },
                {
                  label: "生活分享",
                  value: "2",
                },
                {
                  label: "（官方）产品介绍",
                  value: "3",
                },
                {
                  label: "（官方）产品搭配",
                  value: "4",
                },
                {
                  label: "（官方）功效讲解",
                  value: "5",
                },
                {
                  label: "（官方）护肤课堂",
                  value: "6",
                }
              ],
              multiple: false,
            },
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
          themeName: [{ required: true, message: "请输入名称" }]
        },
        menuApi: "tagManage",
        submitFun: "addOrUpTheme", //提交接口
        detailFun: "getThemeDetail", //头衔详情接口
      };
      return obj;
    },
  },
  created() {

  },
  methods: {
    //分页获取用户头衔列表
    getDatas() {
      this.$store.commit('user/SET_TABLELOADING', true)
      subapi._w.tagManage.getContributeKinds(this.pageOpitons).then((res) => {
        if (res.err === 0) {
          this.$store.commit('user/SET_TABLELOADING', false)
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
    //删除稿件标签
    deleteTheme(id) {
      this.$confirm("此操作将永久删除该文件, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          subapi._w.tagManage.delTheme({ id }).then((res) => {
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
    //新增稿件标签
    addTitle() {
      this.dialogTitle = "新增稿件标签";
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
