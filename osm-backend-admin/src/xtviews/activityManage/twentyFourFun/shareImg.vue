<template>
  <div class="roleManage_main" v-if="isAdd">
    <el-tabs v-model="activeName" type="border-card" @tab-click="handleClick">
      <el-tab-pane name='1' label="游戏清单管理">

      </el-tab-pane>
      <el-tab-pane name='2' label="游戏中⼼banner管理">

      </el-tab-pane>
      <el-tab-pane name='3' label="游戏分享图管理">
        <xt-table-page
          class="xt_table_page"
          :columns="columns"
          :data="datas"
          :total="total"
          tableTitle="游戏分享图管理列表"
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
              >新增分享图</el-button
            >
          </template>
        </xt-table-page>
      </el-tab-pane>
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
import { copyUsername,formatDateTime } from "@/utils/utils.js";
export default {
  components: { XtTablePage, TwentyFourAct },
  data() {
    return {
      activeName:'3',
      isAdd: true,
      datas: [],
      total: 0,
      title: "",
      isShowFooter: false,
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
      routeData: { name: "activityManage_twentyFourFun_shareImg" },
    };
  },
  computed: {
    columns() {
      let arr = [
        {
          title: "分享标题",
          key: "shareTitle",
          minWidth: 200,
          align: "center"
        },
        {
          title: "海报标题",
          key: "posterTitle",
          minWidth: 200,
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
          title: "创建时间",
          key: "createAt",
          width: 200,
          sortable: true,
          align: "center",
          searchable: false,
          formatter: function (row) {
            return formatDateTime(row.createAt);
          },
        },
        {
          title: "分享图",
          key: "shareImage",
          width: 160,
          align: "center",
          formatter: function (row) {
            return `<img loading="lazy" width='100%' src="${row.shareImage}" />`;
          },
        },
        {
          title: "海报图",
          key: "posterImage",
          width: 160,
          align: "center",
          formatter: function (row) {
            return `<img loading="lazy" width='100%' src="${row.posterImage}" />`;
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
                    this.title = "编辑";
                    this.isShowFooter = false;
                    this.$refs.addTwentyFourRef.openDialog(params.row);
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
                      }该分享图?`,
                      "提示",
                      {
                        confirmButtonText: "确定",
                        cancelButtonText: "取消",
                        type: "warning",
                        center: true,
                      }
                    )
                      .then(() => {
                        let obj = {
                          id: params.row.id,
                          status: params.row.status == "1" ? "2" : "1",
                        };
                        this.setOnlineOrOffline(obj);
                      })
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
            title: "分享标题",
            fieldType: "input",
            key: "shareTitle",
            defaults: "",
          },
          {
            title: "分享图(尺寸660*528)",
            fieldType: "pic",
            key: "shareImage",
            defaults: "",
            picOptions: {
              action: this.$baseUrl + "core/sys/upload",
            },
          },
          {
            title: "海报标题",
            fieldType: "input",
            key: "posterTitle",
            defaults: "",
          },
          {
            title: "海报图(尺寸:520*572,注:572为最高高度,可减小)",
            fieldType: "pic",
            key: "posterImage",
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
          shareImage: [{ required: true, message: "请上传分享图" }],
          posterImage: [{ required: true, message: "请上传海报图" }],
          status: [{ required: true, message: "请选择是否上线" }],
          shareTitle: [{ required: true, message: "请输入分享标题" }],
          posterTitle: [{ required: true, message: "请输入海报标题" }],
        },
        menuApi: "activityManage",
        submitFun: "addOrUpTwentyFourShare", //提交接口
        detailFun: "getTwentyFourShareDetails", //Logo详情接口
      };
      return obj;
    },
  },
  created() {},
  methods: {
    handleClick(){
      if (parseInt(this.activeName) == 1) {
        this.$router.push({name:"activityManage_twentyFourFun_index"})
      }
      if (parseInt(this.activeName) == 2) {
        this.$router.push({name:"activityManage_twentyFourFun_center"})
      }
    },
    //分页获取列表
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);
      subapi._w.activityManage
        .getTwentyFourSharePageList(this.pageOpitons)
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
      })
        .then(() => {
          subapi._w.activityManage
            .delTwentyFourShare({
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
        })
        .catch(() => {});
    },
    getData(val) {
      if (val) {
        this.pageOpitons = val;
        this.getDatas();
      }
    },
    //上下线活动
    setOnlineOrOffline(obj) {
      subapi._w.activityManage.setOnlineOrOfflineTwentyFourShare(obj).then((res) => {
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
