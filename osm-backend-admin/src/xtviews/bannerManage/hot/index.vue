/**
  热门内容管理
 */
<template>
  <div class="todoList_main">
    <div class="title">热门内容管理</div>
    <xt-table-page
      class="xt_table_page"
      :columns="columns"
      :data="datas"
      :total="total"
      tableTitle="热门内容管理列表"
      tableTitleTips=""
      :route-data="routeData"
      :buttons-in-row="false"
      :showPageSize="false"
      @on-change="getData"
    >
      <template slot="tableHeaderRight">
        <el-button size="mini" type="primary" @click="addBanner"
          >新增热门内容</el-button
        >
      </template>
    </xt-table-page>
    <!-- 新增/编辑 -->
    <AddBanner
      ref="addBannerRef"
      :drawDialogOptions="drawDialogOptions"
      :isShowFooter="isShowFooter"
      @on-success="getDatas"
    />
  </div>
</template>

<script>
import subapi from "@/api/subapi";
import XtTablePage from "_c/XtTablePage/index";
import AddBanner from "@/xtcomponents/DrawDialog";
import { formatDateTime } from "@/utils/utils.js";
export default {
  components: { XtTablePage, AddBanner },
  data() {
    return {
      total: 0,
      id: "",
      datas: [],
      routeData: { name: "bannerManage_hot_index" },
      contributeDetailDialog: false, //投稿详情弹窗
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
      dialogTitle: "",
      isShowFooter: false,
      templateList: [],
    };
  },
  computed: {
    columns() {
      let arr = [
        {
          title: "banner标题",
          key: "title",
          minWidth: 250,
          align: "center",
          searchable: false,
        },
        {
          title: "banner副标题",
          key: "subtitle",
          width: 130,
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
          width: 130,
          align: "center",
          formatter: function (row) {
            return `<span style="color:${
              row.status == 1 ? "#59C23A" : "#F56C6C"
            }">${row.status == 1 ? "上线" : "下线"}</span>`;
          },
        },
        {
          title: "活动状态",
          key: "topStatus",
          width: 130,
          align: "center",
          formatter: function (row) {
            if (row.topStatus == 1) {
              return "未开始";
            }
            if (row.topStatus == 2) {
              return "进行中";
            }
            if (row.topStatus == 3) {
              return "已结束";
            }
          },
        },
        {
          title: "banner链接",
          key: "link",
          width: 180,
          align: "center",
        },
        {
          title: "开始时间",
          key: "startTime",
          width: 160,
          sortable: true,
          align: "center",
          searchable: false,
          formatter: function (row) {
            return formatDateTime(row.startTime);
          },
        },
        {
          title: "结束时间",
          key: "endTime",
          width: 160,
          sortable: true,
          align: "center",
          searchable: false,
          formatter: function (row) {
            return formatDateTime(row.endTime);
          },
        },
        {
          title: "banner图",
          key: "picture",
          width: 160,
          align: "center",
          formatter: function (row) {
            return `<img loading="lazy" width='100%' src="${row.picture}" />`;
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
                    this.dialogTitle = "编辑Banner";
                    this.isShowFooter = false;
                    this.$refs.addBannerRef.openDialog(params.row);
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
                      }该Banner?`,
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
                        position: params.row.position,
                      };
                      if (params.row.status == "1") {
                        obj.status = "2";
                      } else {
                        obj.status = "1";
                      }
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
                    this.delBanner(params.row.id);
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
            title: "banner标题",
            fieldType: "input",
            key: "title",
            defaults: "",
          },
          {
            title: "banner副标题",
            fieldType: "input",
            key: "subtitle",
            defaults: "",
          },
          {
            title: "banner链接",
            fieldType: "input",
            key: "link",
            defaults: "",
          },
          {
            title: "开始结束时间",
            fieldType: "datetimerange",
            key: "timeLimit",
            defaults: "",
          },
          {
            title: "排序值",
            fieldType: "inputNum",
            key: "sort",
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
            title: "banner图(尺寸630*200)",
            fieldType: "pic",
            key: "picture",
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
                name: "是",
                label: "1",
              },
              {
                name: "否",
                label: "2",
              },
            ],
          },
        ],
        //校验字段
        fieldRules: {
          templateId: [{ required: true, message: "请选择千人千面模板" }],
          picture: [{ required: true, message: "请上传banner图" }],
          status: [{ required: true, message: "请选择是否上线" }],
          title: [{ required: true, message: "请输入banner标题" }],
          timeLimit: [{ required: true, message: "请选择开始结束时间" }],
          sort: [{ required: true, message: "请输入排序值" }],
          subtitle: [{ required: true, message: "请输入banner副标题" }],
          link: [{ required: true, message: "请输入banner链接" }],
        },
        menuApi: "bannerManage",
        submitFun: "addOrUpTop", //提交接口
        detailFun: "getBannerDetailTop", //banner详情接口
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
      subapi._w.bannerManage.getTopPageList(this.pageOpitons).then((res) => {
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
    //删除banner
    delBanner(id) {
      this.$confirm("此操作将永久删除该banner, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      }).then(() => {
        subapi._w.bannerManage.delMainCarouselTop({ id }).then((res) => {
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
    //设置banner上下线
    setOnlineOrOffline(obj) {
      subapi._w.bannerManage.setBannerStatusTop(obj).then((res) => {
        if (res.err === 0) {
          this.$message.success(res.msg);
          this.getDatas();
        } else {
          this.$message.error(res.msg);
        }
      });
    },
    //新增banner
    addBanner() {
      this.dialogTitle = "新增Banner";
      this.isShowFooter = false;
      this.$refs.addBannerRef.openDialog();
    },
  },
};
</script>
<style lang="scss" scoped>
.todoList_main {
  padding: 0 14px;
}
</style>
