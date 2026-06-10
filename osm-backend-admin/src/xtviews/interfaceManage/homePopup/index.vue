<template>
  <div class="logo_main">
    <div class="title">首页弹窗管理</div>
    <xt-table-page
      class="xt_table_page"
      :columns="columns"
      :data="datas"
      :total="total"
      tableTitle="首页弹窗列表"
      :route-data="routeData"
      :buttons-in-row="false"
      :showPageSize="false"
      @on-change="getData"
    >
      <template slot="tableHeaderRight">
        <el-button size="mini" type="primary" @click="addLogo"
          >新增弹窗</el-button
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
      routeData: { name: "interfaceManage_homePopup_index" },
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
      templateList: [],
      dialogTitle: "",
      isShowFooter: false,
    };
  },
  computed: {
    columns() {
      let arr = [
        // {
        //   title: "名称",
        //   key: "title",
        //   minWidth: 250,
        //   align: "center",
        //   searchable: false,
        //   link: true,
        //   eventHandler: (e) => {
        //     this.isShowFooter = true;
        //     this.dialogTitle = "详情";
        //     this.$refs.addLogoRef.openDialog(e);
        //   },
        // },
        {
          title: "按钮跳转链接",
          key: "link",
          minWidth: 200,
          align: "center",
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
          title: "状态",
          key: "status",
          align: "center",
          textColor: function (row) {
            if (row.status == 1) {
              return "#59C23A";
            } else if (row.status == 2) {
              return "#E6A23C";
            }
          },
          formatter: function (row) {
            return row.status == 1 ? "上线" : "下线";
          },
        },
        {
          title: "弹窗背景图",
          key: "backgroundImage",
          width: 160,
          align: "center",
          formatter: function (row) {
            return `<img loading="lazy" width='100%' src="${row.backgroundImage}" />`;
          },
        },
        {
          title: "弹窗按钮图",
          key: "buttonImage",
          width: 160,
          align: "center",
          formatter: function (row) {
            return `<img loading="lazy" width='100%' src="${row.buttonImage}" />`;
          },
        },
        {
          title: "创建时间",
          key: "createAt",
          width: 160,
          sortable: true,
          align: "center",
          searchable: false,
          formatter: function (row) {
            return formatDateTime(row.createAt);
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
                      }该弹窗?`,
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
            title: "按钮跳转链接",
            fieldType: "input",
            key: "link",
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
            title: "弹窗背景图(尺寸560*560)",
            fieldType: "pic",
            key: "backgroundImage",
            defaults: "",
            picOptions: {
              action: this.$baseUrl + "core/sys/upload",
            },
          },
          {
            title: "弹窗按钮图(尺寸376*88)",
            fieldType: "pic",
            key: "buttonImage",
            defaults: "",
            picOptions: {
              action: this.$baseUrl + "core/sys/upload",
            },
          },
          {
            title: "是否上线",
            fieldType: "radio",
            key: "status",
            defaults: "",
            radioOptions: [
              {
                name: "上线",
                label: "1",
              },
              {
                name: "下线",
                label: "2",
              },
            ],
          },
        ],
        //校验字段
        fieldRules: {
          backgroundImage: [{ required: true, message: "请上传弹窗背景图" }],
          buttonImage: [{ required: true, message: "请上传弹窗按钮图" }],
          status: [{ required: true, message: "请选择是否上线" }],
          link: [{ required: true, message: "请输入按钮跳转链接" }],
          templateId: [{ required: true, message: "请选择千人千面模板" }],
        },
        menuApi: "logoManage",
        submitFun: "addOrUpHomePopUp", //提交接口
        detailFun: "getHomePopUpDetail", //Logo详情接口
      };
      return obj;
    },
  },
  created() {
    this.getListTemplate();
  },
  methods: {
    //分页获取banner列表
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);
      subapi._w.logoManage
        .getHomePopUpPageList(this.pageOpitons)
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
        this.getDatas();
      }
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
    //删除Logo
    delLogo(id) {
      this.$confirm("此操作将永久删除该文件, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      }).then(() => {
        subapi._w.logoManage.delHomePopUp({ id }).then((res) => {
          if (res.err === 0) {
            this.$message.success(res.msg);
            this.getDatas();
          } else {
            this.$message.error(res.msg);
          }
        });
      });
    },
    //设置Logo上下线
    setOnlineOrOffline(obj) {
      subapi._w.logoManage.setHomePopUpLine(obj).then((res) => {
        if (res.err === 0) {
          this.$message.success(res.msg);
          this.getDatas();
        } else {
          this.$message.error(res.msg);
        }
      });
    },
    //新增Logo
    addLogo() {
      this.dialogTitle = "新增";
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
