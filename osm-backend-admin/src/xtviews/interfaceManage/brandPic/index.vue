/**
  品牌背景图
 */
<template>
  <div class="logo_main">
    <div class="title">品牌背景图管理</div>
    <xt-table-page
      class="xt_table_page"
      :columns="columns"
      :data="datas"
      :total="total"
      tableTitle="品牌背景图列表"
      :route-data="routeData"
      :buttons-in-row="false"
      :showPageSize="false"
      @on-change="getData"
    >
      <template slot="tableHeaderRight">
        <el-button size="mini" type="primary" @click="addLogo"
          >新增背景图</el-button
        >
      </template>
    </xt-table-page>
    <!-- 新增/编辑 -->
    <Addlogo
      ref="addLogoRef"
      :drawDialogOptions="drawDialogOptions"
      :isShowFooter="isShowFooter"
      @on-success="getDatas"
    />
  </div>
</template>

<script>
import subapi from "@/api/subapi";
import XtTablePage from "_c/XtTablePage/index";
import Addlogo from "@/xtcomponents/DrawDialog";
import { formatDateTime } from "@/utils/utils.js";
export default {
  components: { XtTablePage, Addlogo },
  data() {
    return {
      total: 0,
      id: "",
      datas: [],
      routeData: { name: "interfaceManage_brandPic_index" },
      dialogTitle: "",
      isShowFooter: false,
      templateList: [],
    };
  },
  computed: {
    columns() {
      let arr = [
        {
          title: "标题",
          key: "title",
          minWidth: 150,
          align: "center",
          searchable: false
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
          title: "创建时间",
          key: "createAt",
          width: 170,
          sortable: true,
          align: "center",
          searchable: false,
          formatter: function (row) {
            return formatDateTime(row.createAt);
          },
        },
        {
          title: "封面图",
          key: "coverImage",
          width: 150,
          align: "center",
          formatter: function (row) {
            return `<img loading="lazy" width='100%' src="${row.coverImage}" />`;
          },
        },
        {
          title: "内部图",
          key: "insideChart",
          width: 150,
          align: "center",
          formatter: function (row) {
            return `<img loading="lazy" width='100%' src="${row.insideChart}" />`;
          },
        },
        {
          title: "优先级",
          key: "sort",
          width: 130,
          align: "center",
        },
        {
          title: "所属分类",
          key: "type",
          width: 130,
          align: "center",
          formatter: function (row) {
            if (row.type == 1) {
              return "品牌故事";
            } else if (row.type == 2) {
              return "品牌产品";
            } else {
              return "行业资讯";
            }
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
                    this.dialogTitle = "编辑背景图";
                    this.isShowFooter = false;
                    this.$refs.addLogoRef.openDialog(params.row);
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
                    this.$confirm(
                      `确定${
                        params.row.status == "1" ? "下线" : "上线"
                      }该Logo?`,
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
                        status: params.row.status == "1" ? "2" : "1",
                      };
                      this.setOnlineOrOffline(obj);
                    });
                  },
                },
              },
              params.row.status == "1" ? "下线" : "上线"
            );
            let btn3 = h(
              "el-button",
              {
                props: { size: "mini", type: "text" },
                on: {
                  click: () => {
                    this.delLogo(params.row.id);
                  },
                },
              },
              "删除"
            );
            btns = [btn1, btn2, btn3];
            // btns = [btn1];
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
        modal: true,
        labelPosition: "top",
        fieldList: [
          {
            title: "名称",
            fieldType: "input",
            key: "title",
            defaults: "",
          },
          {
            title: "优先级(值越大越靠前)",
            fieldType: "inputNum",
            key: "sort",
            defaults: 0,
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
            title: "类型",
            fieldType: "select",
            key: "type",
            selectOptions: {
              list: [
                { label: "品牌故事", value: 1 },
                { label: "品牌产品", value: 2 },
                { label: "行业资讯", value: 3 },
              ],
            },
            defaults: "",
          },
          {
            title: "上传封面图",
            fieldType: "pic",
            key: "coverImage",
            defaults: "",
            picOptions: {
              action: this.$baseUrl + "core/sys/upload",
            },
          },
          {
            title: "上传二级页顶部图",
            fieldType: "pic",
            key: "insideChart",
            defaults: "",
            picOptions: {
              action: this.$baseUrl + "core/sys/upload",
            },
          }
        ],
        //校验字段
        fieldRules: {
          coverImage: [{ required: true, message: "请上传封面图" }],
          insideChart: [{ required: true, message: "请上传顶部图" }],
          templateId: [{ required: true, message: "请选择千人千面模板" }],
          type: [{ required: true, message: "请选择类型" }],
          // status: [{ required: true, message: "请选择是否上线" }],
          title: [{ required: true, message: "请输入名称" }],
        },
        menuApi: "logoManage",
        submitFun: "addOrUpBrandPic", //提交接口
        detailFun: "getBrandPicDetail", //Logo详情接口
      };
      return obj;
    },
  },
  created() {
    this.getListTemplate();
  },
  methods: {
    //分页获取品牌故事和行业资讯列表
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);
      subapi._w.logoManage.getBrandList({}).then((res) => {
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
    //删除Logo
    delLogo(id) {
      this.$confirm("此操作将永久删除该文件, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      }).then(() => {
        subapi._w.logoManage.delLogoIcon({ id }).then((res) => {
          if (res.err === 0) {
            this.$message.success(res.msg);
            this.getDatas();
          } else {
            this.$message.error(res.msg);
          }
        });
      });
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
    //新增背景图
    addLogo() {
      this.dialogTitle = "新增背景图";
      this.isShowFooter = false;
      this.$refs.addLogoRef.openDialog();
    },
  },
};
</script>
<style lang="scss" scoped>
.logo_main {
  padding: 0 14px;
}
</style>
