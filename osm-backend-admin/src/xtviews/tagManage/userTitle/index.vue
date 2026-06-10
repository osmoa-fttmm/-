/**
  用户头衔
 */
<template>
  <div class="userTitle_main">
    <div class="title">用户头衔</div>
    <xt-table-page
      class="xt_table_page"
      :columns="columns"
      :data="datas"
      :total="total"
      tableTitle="用户头衔列表"
      :route-data="routeData"
      :buttons-in-row="false"
      :showPageSize="false"
      :table-title="tTitle"
      @on-change="getData"
    >
    </xt-table-page>
    <!-- 新增/编辑 -->
    <AddTitle
      ref="addTitleRef"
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
import { TitleLevel } from "@/utils/formatterConfig";
import { formatDateTime } from "@/utils/utils.js";
export default {
  components: { XtTablePage, AddTitle },
  data() {
    return {
      total: 0,
      id: "",
      datas: [],
      routeData: { name: "tagManage_userTitle_index" },
      vars: {},
      selectDatas: [],
      themeId: "",
      tTitle: "",
      loading: false, //按钮loading
      contributeDetailDialog: false, //投稿详情弹窗
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
      dialogTitle: "", //弹窗标题
      isShowFooter: false,
      fieldArr: [],
    };
  },
  computed: {
    columns() {
      let arr = [
        {
          title: "头衔名称",
          key: "name",
          minWidth: 250,
          align: "center",
          searchable: false,
          link: true,
          eventHandler: (e) => {
            this.isShowFooter = true;
            this.dialogTitle = "用户头衔详情";
            this.fieldArr = [
                      {
                        title: "头衔名称",
                        fieldType: "input",
                        key: "name",
                        defaults: "",
                      },
                      {
                        title: "备注",
                        fieldType: "input",
                        key: "content",
                        defaults: "",
                      },
                      {
                        title: "选择等级",
                        fieldType: "select",
                        key: "type",
                        defaults: "",
                        selectOptions: {
                          list: [
                            {
                              label: "Level-1",
                              value: "1",
                            },
                            {
                              label: "Level-2",
                              value: "2",
                            },
                            {
                              label: "Level-3",
                              value: "3",
                            },
                          ],
                          multiple: false,
                        },
                      },
                    ];
            this.$refs.addTitleRef.openDialog(e);
          },
        },
        {
          title: "等级",
          key: "type",
          width: 180,
          align: "center",
          searchable: false,
          formatter: function (row) {
            return TitleLevel[row.type];
          },
        },
        {
          title: "备注",
          key: "content",
          minWidth: 250,
          align: "center",
          searchable: false,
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
                    this.dialogTitle = "编辑用户头衔";
                    this.fieldArr = [
                      {
                        title: "头衔名称",
                        fieldType: "input",
                        key: "name",
                        defaults: "",
                      },
                      {
                        title: "备注",
                        fieldType: "input",
                        key: "content",
                        defaults: "",
                      }
                    ];
                    this.isShowFooter = false;
                    this.$refs.addTitleRef.openDialog(params.row);
                  },
                },
              },
              "编辑"
            );
            btns = [btn1];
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
        fieldList: this.fieldArr,
        //校验字段
        fieldRules: {
          status: [{ required: true, message: "请选择是否发布" }],
          name: [{ required: true, message: "请输入头衔名称" }],
          type: [{ required: true, message: "请选择头衔等级" }],
        },
        menuApi: "tagManage",
        submitFun: "addOrUpTitle", //提交接口
        detailFun: "getTitleDetail", //头衔详情接口
      };
      return obj;
    },
  },
  created() {},
  methods: {
    //分页获取用户头衔列表
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);
      subapi._w.tagManage.getTitleList(this.pageOpitons).then((res) => {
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
    //删除用户头衔
    delBanner(id) {
      this.$confirm("此操作将永久删除该文件, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          subapi._w.bannerManage.delMainCarousel({ id }).then((res) => {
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
  },
};
</script>
<style lang="scss" scoped>
.userTitle_main {
  padding: 0 14px;
}
</style>
