<template>
  <div class="logo_main">
    <div class="title">企业微信海报</div>
    <xt-table-page
      class="xt_table_page"
      :columns="columns"
      :data="datas"
      :total="total"
      tableTitle="企业微信海报列表"
      :route-data="routeData"
      :buttons-in-row="false"
      :showPageSize="false"
      @on-change="getData"
    >
      <template slot="tableHeaderRight">
        <el-button size="mini" type="primary" @click="addLogo"
          >新增海报</el-button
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
      templateList: [],
      routeData: { name: "interfaceManage_wechatPoster_index" },
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
      dialogTitle: "",
      isShowFooter: false,
    };
  },
  computed: {
    columns() {
      let arr = [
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
        // {
        //   title: "状态",
        //   key: "status",
        //   align: "center",
        //   textColor: function (row) {
        //     if (row.status == 1) {
        //       return "#59C23A";
        //     } else if (row.status == 2) {
        //       return "#E6A23C";
        //     }
        //   },
        //   formatter: function (row) {
        //     return row.status == 1 ? "上线" : "下线";
        //   },
        // },
        {
          title: "创建时间",
          key: "createAt",
          width: 220,
          sortable: true,
          align: "center",
          searchable: false,
          formatter: function (row) {
            return formatDateTime(row.createAt);
          },
        },
        {
          title: "海报图",
          key: "posterPicture",
          width: 160,
          align: "center",
          formatter: function (row) {
            return `<img loading="lazy" width='100%' src="${row.posterPicture}" />`;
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
                      }该小程序分享图?`,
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
                    this.delLogo(params.row.id);
                  },
                },
              },
              "删除"
            );
            btns = [btn1, btn3];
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
            title: "千人千面模板名称",
            fieldType: "temSelect",
            key: "templateId",
            selectOptions: {
              list: this.templateList,
            },
            defaults: "",
          },
          {
            title: "海报图片(尺寸686*800)",
            fieldType: "pic",
            key: "posterPicture",
            defaults: "",
            picOptions: {
              action: this.$baseUrl + "core/sys/upload",
            },
          },
        ],
        //校验字段
        fieldRules: {
          posterPicture: [{ required: true, message: "请上传海报图片" }],
          templateId: [{ required: true, message: "请选择千人千面模板" }],
        },
        menuApi: "logoManage",
        submitFun: "addOrUpWeChatQrCode", //提交接口
        detailFun: "getWeChatQrCodeDetail", //Logo详情接口
      };
      return obj;
    },
  },
  created() {
    this.getListTemplate();
  },
  methods: {
    getDatas() {
      this.$store.commit('user/SET_TABLELOADING',true)
      subapi._w.logoManage.getWeChatQrCodePageList(this.pageOpitons).then((res) => {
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
    delLogo(id) {
      this.$confirm("此操作将永久删除该文件, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          subapi._w.logoManage.delWeChatQrCode({ id }).then((res) => {
            if (res.err === 0) {
              this.$message.success(res.msg);
              this.getDatas();
            } else {
              this.$message.error(res.msg);
            }
          });
        })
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
      subapi._w.logoManage.setAppletShareStatus(obj).then((res) => {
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
    }
  },
};
</script>
<style lang="scss" scoped>
.logo_main {
  padding: 0 14px;
}
</style>
