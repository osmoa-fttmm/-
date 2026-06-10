<template>
  <div class="todoList_main">
    <div class="title">企业微信二维码展示落地页</div>
    <xt-table-page
      class="xt_table_page"
      :columns="columns"
      :data="datas"
      :total="total"
      tableTitle="企业微信二维码列表"
      :route-data="routeData"
      :buttons-in-row="false"
      :showPageSize="false"
      @on-change="getData"
    >
      <template slot="tableHeaderRight">
        <el-button type="primary" size="mini" @click="addWxCode"
          >新增二维码</el-button
        >
      </template>
    </xt-table-page>
    <AddWxCode
      ref="addWxCodeRef"
      :drawDialogOptions="drawDialogOptions"
      :isShowFooter="isShowFooter"
      @on-success="getDatas"
    />
  </div>
</template>

<script>
import subapi from "@/api/subapi";
import XtTablePage from "_c/XtTablePage/index";
import AddWxCode from "@/xtcomponents/DrawDialog";
// import { formatDateTime } from "@/utils/utils";
export default {
  components: { XtTablePage, AddWxCode },
  data() {
    return {
      total: 0,
      id: "",
      title: "",
      datas: [],
      isShowFooter:false,
      routeData: { name: "thirdparty_weChatCode_index" },
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
    };
  },
  computed: {
    columns() {
      let arr = [
        {
          title: "主标题",
          key: "title",
          minWidth: 220,
          align: "center",
        },
        {
          title: "副标题",
          key: "subTitle",
          minWidth: 200,
          align: "center",
        },
        {
          title: "二维码",
          key: "qrCode",
          minWidth: 130,
          align: "center",
          formatter: function (row) {
            return row.qrCode
              ? `<img width='100px' style="display: inline-block;vertical-align: bottom;" src="${row.qrCode}" />`
              : "暂无";
          },
        },
        {
          title: "是否上线",
          key: "status",
          minWidth: 120,
          align: "center",
          formatter: function (row) {
            return `<span style="color:${
              row.status == 1 ? "#59C23A" : "#F56C6C"
            }">${row.status == 1 ? "上线" : "下线"}</span>`;
          },
        },
        {
          title: "操作",
          key: "handleBtn",
          width: 180,
          align: "center",
          render: (h, params) => {
            return (
              <span>
                <el-button
                  type="text"
                  onClick={() => {
                    this.title = "编辑";
                    this.$refs.addWxCodeRef.openDialog({ id: params.row.id });
                  }}
                >
                  编辑
                </el-button>
                <el-button
                  type="text"
                  onClick={() => {
                    this.$confirm(
                      `确定${
                        params.row.status == "1" ? "下线" : "上线"
                      }该二维码?`,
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
                      this.setOnlineOrOfflineWechatQrCode(obj);
                    });
                  }}
                >
                  {params.row.status == 2 ? "上线" : "下线"}
                </el-button>
              </span>
            );
          },
        },
      ];
      return arr;
    },
    drawDialogOptions() {
      let obj = {
        width: "30%",
        title: this.title,
        direction: "rtl",
        modal: true,
        labelPosition: "top",
        fieldList: [
          {
            title: "标题",
            fieldType: "input",
            key: "title",
            defaults: "",
          },
          {
            title: "副标题",
            fieldType: "input",
            key: "subTitle",
            defaults: "",
          },
          {
            title: "企业微信二维码图片",
            fieldType: "pic",
            key: "qrCode",
            defaults: "",
            picOptions: {
              action: this.$baseUrl + "core/sys/upload",
            },
          },
          {
            title: "是否上线",
            fieldType: "radio",
            key: "status",
            defaults: "1",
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
          title: [{ required: true, message: "请输入" }],
          subTitle: [{ required: true, message: "请输入" }],
          qrCode: [{ required: true, message: "请选择" }],
          status: [{ required: true, message: "请选择" }],
        },
        menuApi: "thirdManage",
        submitFun: "addOrUpWechatQrCode", //提交接口
        detailFun: "getDetailsWechatQrCode", //详情接口
      };
      return obj;
    },
  },
  created() {},
  methods: {
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);
      subapi._w.thirdManage
        .getPageListWechatQrCode(this.pageOpitons)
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
    addWxCode() {
      this.title = "新增";
      this.$refs.addWxCodeRef.openDialog();
    },
    setOnlineOrOfflineWechatQrCode(obj) {
      subapi._w.thirdManage.setOnlineOrOfflineWechatQrCode(obj).then((res) => {
        if (res.err === 0) {
          this.$message.success(res.msg);
          this.getDatas();
        } else {
          this.$message.error(res.msg);
        }
      });
    },
    // formatDateTime,
  },
};
</script>
<style lang="scss" scoped>
.todoList_main {
  padding: 0 14px;
}
</style>
