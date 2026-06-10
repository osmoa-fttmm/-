/**
  游戏中⼼banner管理
 */
<template>
  <div class="roleManage_main" v-if="isAdd">
    <el-tabs v-model="activeName" type="border-card" @tab-click="handleClick">
      <el-tab-pane name="1" label="游戏清单管理"> </el-tab-pane>
      <el-tab-pane name="2" label="游戏中⼼banner管理">
        <xt-table-page
          class="xt_table_page"
          :columns="columns"
          :data="datas"
          :total="total"
          tableTitle="游戏中⼼banner管理列表"
          :route-data="routeData"
          :buttons-in-row="false"
          :showPageSize="false"
          @on-change="getData"
        >
          <template slot="tableHeaderRight">
            <el-button
              style="margin-left: 16px"
              type="primary"
              size="mini"
              @click="addAct"
              >新增游戏中⼼banner管理</el-button
            >
          </template>
        </xt-table-page>
      </el-tab-pane>
      <el-tab-pane name="3" label="游戏分享图管理"> </el-tab-pane>
    </el-tabs>

    <!-- 新增/编辑 -->
    <TwentyFourAct
      ref="addTwentyFourRef"
      :drawDialogOptions="drawDialogOptions"
      :isShowFooter="isShowFooter"
      @on-success="getDatas"
    />
  </div>
</template>

<script>
var moment = require("moment");
import subapi from "@/api/subapi";
import XtTablePage from "_c/XtTablePage/index";
import TwentyFourAct from "@/xtcomponents/DrawDialog";
import { copyUsername } from "@/utils/utils.js";
export default {
  components: { XtTablePage, TwentyFourAct },
  data() {
    return {
      activeName: "2",
      isAdd: true,
      datas: [],
      total: 0,
      title: "",
      isShowFooter: false,
      templateList:[],
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
      routeData: { name: "activityManage_twentyFourFun_center" },
    };
  },
  computed: {
    columns() {
      let arr = [
        {
          title: "banner⼩标题",
          key: "activityMethod",
          align: "center",
          minWidth: 200,
        },
        {
          title: "banner标题",
          key: "title",
          align: "center",
          minWidth: 200,
        },
        {
          title: "banner副标题",
          key: "summary",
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
          title: "banner状态",
          key: "status",
          width: 130,
          align: "center",
          searchtype: "daterange",
          formatter: function (row) {
            return row.status == 1 ? "上线中" : "下线中";
          },
        },
        {
          title: "banner排序",
          key: "sort",
          align: "center",
          minWidth: 200,
        },
        {
          title: "创建时间",
          key: "createAt",
          width: 180,
          sortable: true,
          align: "center",
          searchtype: "daterange",
          formatter: function (row) {
            return row.createAt
              ? moment(row.createAt).format("YYYY-MM-DD HH:mm:ss")
              : "暂无";
          },
        },
        {
          title: "封面图",
          key: "picture",
          minWidth: 130,
          align: "center",
          formatter: function (row) {
            return row.picture
              ? `<img width='100%' style="display: inline-block;vertical-align: middle;" src="${row.picture}" />`
              : "暂无";
          },
        },
        {
          title: "操作",
          key: "handleBtn",
          width: 180,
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
                      }该banner?`,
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
                    this.title = "编辑";
                    this.isShowFooter = false;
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
        title: this.title,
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
            title: "banner⼩标题",
            fieldType: "input",
            key: "activityMethod",
            defaults: "",
          },
          {
            title: "banner副标题",
            fieldType: "input",
            key: "summary",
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
            title: "banner优先展示值（越⼤越靠前，默认为0）",
            fieldType: "input",
            key: "sort",
            defaults: "",
          },
          {
            title: "绑定链接",
            fieldType: "textarea",
            key: "link",
            defaults: "",
          },
          {
            title: "banner封⾯图(尺寸686*375)",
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
                name: "上线",
                label: "1",
              },
              {
                name: "下线",
                label: "2",
              },
            ],
          },
          {
            title: "*",
            fieldType: "hidden",
            key: "type",
            defaults: 1,
          },
        ],
        //校验字段
        fieldRules: {
          title: [{ required: true, message: "请输入banner标题" }],
          summary: [{ required: true, message: "请输入banner副标题" }],
          activityMethod: [{ required: true, message: "请输入banner⼩标题" }],
          picture: [{ required: true, message: "请选择banner封⾯图" }],
          status: [{ required: true, message: "请选择是否上线" }],
          sort: [{ required: true, message: "请输入banner优先展示值" }],
          link: [{ required: true, message: "请输入banner绑定链接" }],
        },
        menuApi: "activityManage",
        submitFun: "addOrUpGameCarousel", //提交接口
        detailFun: "getGameCarousel", //banner详情接口
      };
      return obj;
    },
  },
  created() {
    this.getListTemplate();
  },
  methods: {
    handleClick() {
      if (parseInt(this.activeName) == 1) {
        this.$router.push({ name: "activityManage_twentyFourFun_index" });
      }
      if (parseInt(this.activeName) == 3) {
        this.$router.push({ name: "activityManage_twentyFourFun_shareImg" });
      }
    },
    //分页获取列表
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);
      subapi._w.activityManage
        .getGameCarouselList(this.pageOpitons)
        .then((res) => {
          if (res.err === 0) {
            this.$store.commit("user/SET_TABLELOADING", false);
            this.datas = res.data.list;
            this.total = res.data.total;
          }
        });
    },
    //删除活动
    delActivity(id) {
      this.$confirm("此操作将永久删除该banner, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      }).then(() => {
        subapi._w.activityManage
          .delOrUpGameCarousel({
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
        this.pageOpitons.type = 1;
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
    //上下线活动
    setGameStatus(obj) {
      subapi._w.activityManage.setGameStatusCarousel(obj).then((res) => {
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
      this.title = "新增";
      this.isShowFooter = false;
      this.$refs.addTwentyFourRef.openDialog();
    },
    copyUsername,
  },
};
</script>
<style lang="scss" scoped>
.roleManage_main {
  padding: 20px 14px 0;
}
</style>
