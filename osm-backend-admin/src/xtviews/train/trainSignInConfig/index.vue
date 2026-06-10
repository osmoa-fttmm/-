/**
 * 签到活动配置
 */
<template>
  <div class="userTag_main" v-if="isAdd && isDetail && isEdit && isRecord">
    <div class="title">签到活动管理</div>

    <xt-table-page class="xt_table_page" :columns="columns" :data="datas" :total="total" tableTitle="签到活动列表" :route-data="routeData" :buttons-in-row="false" :showPageSize="false" @on-change="getData">
      <template slot="tableHeaderRight">
        <el-button size="mini" type="primary" icon="el-icon-download" @click="onExport">导出活动清单</el-button>
      </template>
      <template slot="tableHeaderRight">
        <el-button size="mini" type="primary" icon="el-icon-circle-plus" @click="AddSignIn">新增签到活动</el-button>
      </template>
    </xt-table-page>
    <el-dialog :visible.sync="imgDialog" custom-class="imgDialog" width="550px">
      <div style="width: 500px; height: 500px; margin: 0 auto">
        <vue-qr style="width: 500px; height: 500px;" :text="currSignInPassword" ref="qrcode"></vue-qr>
      </div>
      <div class="down-button">
        <el-button size="mini" type="primary" icon="el-icon-circle-plus" @click="downloadQRCode">下载</el-button>
      </div>
    </el-dialog>
  </div>

  <AddSignIn :actParams="actParams" @closeForm="isAdd = true" v-else-if="!isAdd" />
  <DetailSignIn :actParams="actParams" @closeForm="isDetail = true" v-else-if="!isDetail" />
  <EditSignIn :actParams="actParams" @closeForm="isEdit = true" v-else-if="!isEdit" />
</template>

<script>
import subapi from "@/api/subapi";
import XtTablePage from "_c/XtTablePage/index";
import { formatDateTime } from "@/utils/utils.js";
import AddSignIn from "./addSignIn.vue";
import DetailSignIn from "./detailSignIn.vue";
import EditSignIn from "./editSignIn.vue";
import VueQr from "vue-qr";

export default {
  components: { XtTablePage, AddSignIn, EditSignIn, DetailSignIn, VueQr },
  data() {
    return {
      total: 0,
      id: "",
      datas: [],
      loadingUrlShort: false,
      autoReplyList: {},
      isShowFooter: false,
      routeData: { name: "train_trainSignInConfig_index" },
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
      dialogTitle: "",
      loading: false,
      isAdd: true,
      isRecord: true,
      actParams: {
        id: "",
      },
      isDetail: true,
      isEdit: true,
      selectedList: [],
      imgDialog: false,
      currActivityName: "",
      currSignInPassword: "",
    };
  },
  computed: {
    columns() {
      let arr = [
        {
          title: "活动名称",
          key: "title",
          minWidth: 180,
          align: "center",
          link: true,
          searchable: true,
          eventHandler: (e) => {
            this.isDetail = false;
            this.actParams = {
              id: e.id,
            };
          },
        },
        {
          title: "模式",
          key: "signInMode",
          width: 200,
          align: "center",
          searchable: true,
          selectlist: [
            { name: "扫码签到", value: "1" },
            { name: "口令签到", value: "2" },
            { name: "扫码+口令二者一项即可", value: "3" },
          ],
          formatter: function (row) {
            return `<span class="el-tag el-tag--medium ${
              row.signInMode == "1"
                ? "el-tag--success"
                : row.signInMode == "2"
                ? "el-tag--danger"
                : "el-tag--warning"
            }">${
              row.signInMode == "1"
                ? "扫码签到"
                : row.signInMode == "2"
                ? "口令签到"
                : "扫码+口令二者一项即可"
            }</span>`;
          },
        },
        {
          title: "二维码",
          key: "qrcodeText",
          minWidth: 180,
          align: "center",
          link: true,
          eventHandler: (e) => {
            this.imgDialog = true;
            this.currSignInPassword = e.signInPassword;
            this.currActivityName = e.title;
          },
        },
        {
          title: "口令",
          key: "signInPassword",
          minWidth: 180,
          align: "center",
        },
        {
          title: "签到地点",
          key: "place",
          minWidth: 180,
          align: "center",
          formatter: function (row) {
            return `<span>${row.place ? row.place : "-"}</span>`;
          },
        },
        {
          title: "联系人",
          key: "phone",
          minWidth: 180,
          align: "center",
          formatter: function (row) {
            return `<span>${row.phone ? row.phone : "-"}</span>`;
          },
        },
        {
          title: "活动描述",
          key: "description",
          minWidth: 180,
          align: "center",
          formatter: function (row) {
            return `<span>${row.description ? row.description : "-"}</span>`;
          },
        },
        {
          title: "签到开始时间",
          key: "signInStartTime",
          minWidth: 180,
          align: "center",
          formatter: function (row) {
            return formatDateTime(row.signInStartTime);
          },
        },
        {
          title: "签到结束时间",
          key: "signInEndTime",
          minWidth: 180,
          align: "center",
          formatter: function (row) {
            return formatDateTime(row.signInEndTime);
          },
        },
        {
          title: "已签到人数",
          key: "count",
          minWidth: 180,
          align: "center",
          formatter: function (row) {
            return `<span>${row.count ? row.count : "0"}</span>`;
          },
        },
        {
          title: "创建时间",
          key: "createAt",
          minWidth: 180,
          align: "center",
          formatter: function (row) {
            return formatDateTime(row.createAt);
          },
        },
        {
          title: "备注",
          key: "remark",
          minWidth: 180,
          align: "center",
          formatter: function (row) {
            return `<span>${row.remark ? row.remark : "-"}</span>`;
          },
        },
        {
          title: "操作",
          key: "handleBtn",
          minWidth: 400,
          align: "center",
          render: (h, params) => {
            let btns = [];
            let btn1 = h(
              "el-button",
              {
                props: {
                  size: "mini",
                  type: "info",
                  icon: "el-icon-date",
                  plain: true,
                  round: true,
                },
                on: {
                  click: () => {
                    const vm = this;
                    openPage(vm, "activityManage_blindBox_blindRecord", {
                      id: params.row.id,
                    });
                  },
                },
              },
              "活动签到记录"
            );
            let btn4 = h(
              "el-button",
              {
                props: {
                  size: "mini",
                  type: "warning",
                  icon: "el-icon-download",
                  plain: true,
                  round: true,
                },
                on: {
                  click: () => {
                    this.$confirm("确定导出该记录?", "提示", {
                      confirmButtonText: "确定",
                      cancelButtonText: "取消",
                      type: "warning",
                    })
                      .then(() => {
                        this.exportRelationAwarded({
                          activityId: params.row.id,
                        });
                      })
                      .catch(() => {});
                  },
                },
              },
              "活动签到记录导出"
            );
            let btn2 = h(
              "el-button",
              {
                props: {
                  size: "mini",
                  type: "primary",
                  icon: "el-icon-edit",
                  plain: true,
                  round: true,
                },
                on: {
                  click: () => {
                    this.EditSignIn(params.row.id);
                  },
                },
              },
              "编辑签到活动"
            );
            let btn3 = h(
              "el-button",
              {
                props: {
                  size: "mini",
                  type: "danger",
                  icon: "el-icon-delete",
                  plain: true,
                  round: true,
                },
                on: {
                  click: () => {
                    this.delQuestions(params.row.id);
                  },
                },
              },
              "删除"
            );
            let btn5 = h(
              "el-button",
              {
                props: {
                  size: "mini",
                  type: "info",
                  icon: "el-icon-postcard",
                  plain: true,
                  round: true,
                },
                on: {
                  click: () => {
                    //
                  },
                },
              },
              "查看二维码"
            );
            btns = [btn5, btn2, btn3, btn1, btn4];
            return h("div", btns);
          },
        },
      ];
      return arr;
    },
  },
  created() {
    // this.getListTemplate();
  },
  methods: {
    downloadQRCode() {
      // 获取vue-qr组件的DOM元素
      const qrcodeElement = this.$refs.qrcode.$el;

      // 检查qrcodeElement是否是canvas或img
      if (qrcodeElement.tagName === "CANVAS") {
        // 如果是canvas，则直接将其转换为DataURL
        const dataUrl = qrcodeElement.toDataURL("image/png");
        this.triggerDownload(dataUrl, "qrcode.png");
      } else if (qrcodeElement.tagName === "IMG") {
        // 如果是img，你可能需要从src属性获取URL（这取决于vue-qr的实现）
        // 但通常vue-qrcode会将二维码渲染为canvas，所以这个分支可能不需要
        // 假设img的src是一个可用的DataURL或BlobURL
        const dataUrl = qrcodeElement.src;
        this.triggerDownload(dataUrl, this.currActivityName + "二维码.png");
      }
    },
    triggerDownload(dataUrl, filename) {
      // 创建一个a元素用于下载
      const link = document.createElement("a");
      link.href = dataUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    },
    //分页获取规格列表
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);
      subapi._w.trainManage
        .getActivitySignInPageList(this.pageOpitons)
        .then((res) => {
          if (res.err === 0) {
            this.$store.commit("user/SET_TABLELOADING", false);
            this.datas = res.data.list;
            this.datas.forEach((ele) => {
              ele.qrcodeText = "查看二维码";
            });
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
    selectChange(val) {
      let arr = [];
      if (val.length > 0) {
        val.forEach((ele) => {
          arr.push(ele.id);
        });
      }
      this.selectedList = arr;
      console.log(this.selectedList);
    },
    //删除签到活动
    delQuestions(id) {
      this.$confirm("是否删除该签到活动, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          subapi._w.trainManage.delActivitySignIn({ id }).then((res) => {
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

    //新增签到活动
    AddSignIn() {
      this.isAdd = false;
      this.actParams = {
        id: "s",
      };
    },
    EditSignIn(id) {
      this.isEdit = false;
      this.actParams = {
        id: id,
      };
    },
    onExport() {
      const da = JSON.parse(JSON.stringify(this.pageOpitons));
      delete da.pagesize;
      delete da.currpage;
      this.$confirm("确定导出该记录?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          this.doExport2(da);
        })
        .catch(() => {});
    },
    doExport2(vars) {
      subapi._w.trainManage.exportTrainActivitySignIn(vars).then((res) => {
        const link = document.createElement("a");
        let blob = new Blob([res], { type: "application/vnd.ms-excel" });
        link.style.display = "none";
        link.href = URL.createObjectURL(blob);
        link.download = `签到活动清单.xlsx`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      });
    },
    closeForm(ref) {
      this.$refs[ref].resetFields();
    },
    formatDateTime,
  },
};
</script>
<style lang="scss" scoped>
.userTag_main {
  padding: 0 14px;
  .el-dialog__header {
    background-color: #fff !important;
  }
  .down-button {
    width: 60%;
    margin: 0 auto;
  }
}
</style>
