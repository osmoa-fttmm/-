/**
 * 兑换记录
 */
<template>
  <div class="userTag_main">
    <div class="title">兑换记录</div>
    <xt-table-page class="xt_table_page" :columns="columns" :data="datas" :total="total" tableTitle="积分兑换记录列表" :route-data="routeData" :buttons-in-row="false" :showPageSize="false"
      exportUrl="giftManage.exportExchangeGifts,兑换记录" @on-change="getData">
      <template slot="tableHeaderRight">
        <el-button size="mini" type="primary" @click="upLoadExcel">
          导入excel
        </el-button>
      </template>
    </xt-table-page>
    <!-- 兑换人详情 -->
    <DrawDetail ref="drawDetailRef" :drawDialogOptions="drawOptions" :isShowFooter="isShowFooter" />
    <!-- 兑换记录 -->
    <RecordTable ref="recordTabRef" />
    <!-- 查看地址 -->
    <ViewAddress ref="viewAddressRef" />
    <!-- 核销 -->
    <WriteOff ref="writeOffRef" @on-success="getDatas" />
    <!-- 导入excel -->
    <UploadExcel ref="uploadExcelRef" @on-success="getDatas" />
    <el-dialog :visible.sync="changeStoreDialog" width="500px" title="更换门店" @close="clearStoreForm">
      <el-form ref="storeFormRef" label-position="top" label-width="110px" :model="storeForm" :rules="storeRules">
        <el-form-item label="选择门店" prop="storeId">
          <el-select size="small" style="width: 100%" v-model="storeForm.storeId" filterable clearable remote reserve-keyword :remote-method="remoteMethod" :loading="selectLoading"
            placeholder="请输入门店关键字">
            <el-option v-for="ele in storeList" :key="ele.id" :label="ele.name" :value="ele.id">
            </el-option>
          </el-select>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button size="mini" @click="changeStoreDialog = false">取 消</el-button>
        <el-button size="mini" type="primary" @click="submitStoreForm" :loading="btnLoading">确 定</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import subapi from "@/api/subapi";
import mrzzapi from "@/api/mrzzapi";
import XtTablePage from "_c/XtTablePage/index";
import DrawDetail from "./detailDialog";
import RecordTable from "./recordTable";
import UploadExcel from "./uploadExcel";
import ViewAddress from "@/xtviews/activityManage/components/viewAddress.vue";
import WriteOff from "./writeOff.vue";
import { formatDateTime } from "@/utils/utils.js";
export default {
  components: {
    XtTablePage,
    DrawDetail,
    RecordTable,
    UploadExcel,
    ViewAddress,
    WriteOff,
  },
  data() {
    return {
      total: 0,
      id: "",
      datas: [],
      drawOptions: {},
      routeData: { name: "integralMall_exchangeRecord_index" },
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
      storeForm: {
        id: "",
        storeId: "",
      },
      storeRules: {
        storeId: [{ required: true, message: "请选择门店" }],
      },
      storeList: [],
      loading: false,
      selectLoading: false,
      isShowFooter: true,
      changeStoreDialog: false,
      btnLoading: false,
    };
  },
  computed: {
    columns() {
      let arr = [
        {
          title: "礼品名称",
          key: "giftName",
          minWidth: 180,
          align: "center",
          searchable: true,
        },
        {
          title: "状态",
          key: "exchangeStatus",
          width: 120,
          align: "center",
          searchable: true,
          selectlist: [
            {
              name: "核销完毕",
              value: 2,
            },
            {
              name: "待核销",
              value: 1,
            },
          ],
          formatter: function (row) {
            return row.exchangeStatus == 1 ? "待核销" : "核销完毕";
          },
          textColor: function (row) {
            if (row.exchangeStatus == 1) {
              return "#59C23A";
            } else if (row.exchangeStatus == 2) {
              return "#E6A23C";
            } else {
              return "#F56C6C";
            }
          },
        },
        {
          title: "兑换人",
          key: "nickName",
          minWidth: 200,
          searchable: true,
          align: "center",
          link: true,
          eventHandler: (e) => {
            this.isShowFooter = true;
            this.drawOptions = this.fansDetailDialog;
            this.$nextTick(() => {
              this.$refs.drawDetailRef.openDialog({ id: e.fansId });
            });
          },
        },
        {
          title: "openid",
          key: "fansId",
          minWidth: 200,
          searchable: true,
          align: "center",
        },
        {
          title: "兑换人手机号",
          key: "phone",
          minWidth: 200,
          searchable: true,
          align: "center",
        },
        {
          title: "门店名称",
          key: "storeName",
          minWidth: 200,
          searchable: true,
          align: "center",
          link: true,
          eventHandler: (e) => {
            if (e.fansStoreId) {
              this.isShowFooter = true;
              this.drawOptions = this.storeDetailDialog;
              this.$nextTick(() => {
                this.$refs.drawDetailRef.openDialog({ id: e.fansStoreId });
              });
            } else {
              this.$message.warning("暂无门店");
            }
          },
        },
        {
          title: "数量",
          key: "giftNumber",
          width: 130,
          sortable: true,
          align: "center",
        },
        {
          title: "礼品类别",
          key: "giftCategory",
          width: 120,
          align: "center",
          searchable: true,
          formatter: function (row) {
            return row.myGift.giftCategory == 1 ? "实物" : "非实物";
          },
          selectlist: [
            {
              name: "实物",
              value: 1,
            },
            {
              name: "非实物",
              value: 2,
            },
          ],
        },
        {
          title: "兑换时间",
          key: "createAt",
          width: 200,
          sortable: true,
          searchable: true,
          align: "center",
          searchtype: "daterange",
          formatter: function (row) {
            return formatDateTime(row.createAt);
          },
        },
        {
          title: "操作",
          key: "handleBtn",
          minWidth: 250,
          align: "center",
          render: (h, params) => {
            let btns = [];
            let btn1 = h(
              "el-button",
              {
                style: {
                  display:
                    params.row.storeName != "-" ? "inline-block" : "none",
                },
                props: { size: "mini", type: "text" },
                on: {
                  click: () => {
                    this.isShowFooter = false;
                    this.drawOptions = this.sendDialog;
                    this.$nextTick(() => {
                      this.$refs.drawDetailRef.openDialog({
                        userId: params.row.fansId,
                        userType: 2,
                      });
                    });
                  },
                },
              },
              "发送通知"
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
                    this.$refs.recordTabRef.openDialog({
                      fansId: params.row.fansId,
                    });
                  },
                },
              },
              "兑换记录"
            );
            let btn3 = h(
              "el-button",
              {
                props: {
                  size: "mini",
                  type: "text",
                },
                on: {
                  click: () => {
                    if (params.row.fansStoreId) {
                      this.$refs.recordTabRef.openDialog({
                        fansStoreId: params.row.fansStoreId,
                      });
                    } else {
                      this.$message.warning("暂无门店记录");
                    }
                  },
                },
              },
              "门店记录"
            );
            let btn4 = h(
              "el-button",
              {
                style: {
                  display:
                    params.row.exchangeStatus == 1 ? "inline-block" : "none",
                },
                props: {
                  size: "mini",
                  type: "text",
                  disabled: params.row.isSend == 1,
                },
                on: {
                  click: () => {
                    this.$confirm("确定发送到货消息?", "提示", {
                      confirmButtonText: "确定",
                      cancelButtonText: "取消",
                      type: "warning",
                    })
                      .then(() => {
                        if (params.row.isSend == 1) return;
                        this.sendArrivalMsg({
                          recordIdList: [params.row.id],
                          type: 1,
                        });
                      })
                      .catch(() => {});
                  },
                },
              },
              "发送到货消息"
            );
            let btn5 = h(
              "el-button",
              {
                style: {
                  display:
                    params.row.isFillInAddress == 1 ? "inline-block" : "none",
                },
                props: {
                  size: "mini",
                  type: "text",
                },
                on: {
                  click: () => {
                    if (params.row.receivingMessage) {
                      this.$refs.viewAddressRef.openDialog(
                        params.row.receivingMessage
                      );
                    } else {
                      this.$message.warning("暂无地址信息!");
                    }
                  },
                },
              },
              "查看地址"
            );
            let btn6 = h(
              "el-button",
              {
                props: {
                  size: "mini",
                  type: "text",
                  disabled: params.row.exchangeStatus == 2,
                },
                on: {
                  click: () => {
                    this.$refs.writeOffRef.openDialog({ id: params.row.id });
                  },
                },
              },
              "核销"
            );
            let btn7 = h(
              "el-button",
              {
                props: { size: "mini", type: "text" },
                on: {
                  click: () => {
                    this.storeForm.id = params.row.id;
                    
                    this.changeStoreDialog = true;
                  },
                },
              },
              "变更核销门店"
            );
            btns = [btn1, btn2, btn3, btn4, btn5, btn6, btn7];
            return h("div", btns);
          },
        },
      ];
      return arr;
    },
    // 弹窗表单配置
    giftDetailDialog() {
      return {
        width: "40",
        title: "礼品详情",
        direction: "rtl",
        modal: true,
        labelPosition: "top",
        fieldList: [
          {
            title: "礼品名称",
            fieldType: "input",
            key: "giftName",
            span: 12,
            defaults: "",
          },
          {
            title: "礼品类别",
            fieldType: "select",
            key: "giftCategory",
            span: 12,
            selectOptions: {
              list: [
                {
                  label: "实物",
                  value: "1",
                },
                {
                  label: "非实物",
                  value: "2",
                },
              ],
              multiple: false,
            },
            defaults: "",
          },
          {
            title: "数量",
            fieldType: "inputNum",
            key: "giftNumber",
            span: 12,
            defaults: "",
          },
          {
            title: "门店名称",
            fieldType: "inputNum",
            key: "storeName",
            span: 12,
            defaults: "",
          },
          {
            title: "状态",
            fieldType: "radio",
            key: "exchangeStatus",
            defaults: "",
            radioOptions: [
              {
                name: "核销完毕",
                label: "2",
              },
              {
                name: "待核销",
                label: "1",
              },
            ],
          },
        ],
        menuApi: "giftManage",
        detailFun: "getExchangeDetails", //礼品详情接口
      };
    },
    // 发送消息弹窗表单配置
    sendDialog() {
      return {
        width: "40",
        title: "发送通知",
        direction: "rtl",
        modal: true,
        labelPosition: "top",
        fieldList: [
          {
            title: "标题",
            fieldType: "input",
            key: "infoName",
            defaults: "",
          },
          {
            title: "正文",
            fieldType: "textarea",
            key: "infoContent",
            defaults: "",
          },
        ],
        //校验字段
        fieldRules: {
          infoName: [{ required: true, message: "请输入标题" }],
          infoContent: [{ required: true, message: "请输入正文" }],
        },
        menuApi: "giftManage",
        submitFun: "addInfoExchangeGifts", //发送消息通知
      };
    },
    // 兑换人弹窗表单配置
    fansDetailDialog() {
      return {
        width: "40",
        title: "兑换人信息",
        direction: "rtl",
        modal: true,
        labelPosition: "top",
        fieldList: [
          {
            title: "昵称",
            fieldType: "input",
            key: "nickName",
            span: 12,
            defaults: "",
          },
          {
            title: "绑定门店",
            fieldType: "input",
            key: "csStore",
            span: 12,
            defaults: "",
          },
          {
            title: "手机号码",
            fieldType: "input",
            key: "phone",
            span: 12,
            defaults: "",
          },
          {
            title: "身份类型",
            fieldType: "radio",
            key: "shoppingGuide",
            defaults: "",
            span: 12,
            radioOptions: [
              {
                name: "导购",
                label: "1",
              },
              {
                name: "正常用户",
                label: "2",
              },
            ],
          },
        ],
        fieldRules: {},
        menuApi: "giftManage",
        detailFun: "getFansDetails", //兑换人详情接口
      };
    },
    // 门店弹窗表单配置
    storeDetailDialog() {
      return {
        width: "40",
        title: "门店详情",
        direction: "rtl",
        modal: true,
        labelPosition: "top",
        fieldList: [
          {
            title: "门店名称",
            fieldType: "input",
            key: "name",
            span: 12,
            defaults: "",
          },
          {
            title: "省",
            fieldType: "input",
            key: "province",
            span: 12,
            defaults: "",
          },
          {
            title: "市",
            fieldType: "input",
            key: "city",
            span: 12,
            defaults: "",
          },
          {
            title: "区",
            fieldType: "input",
            key: "area",
            span: 12,
            defaults: "",
          },
          {
            title: "联系人",
            fieldType: "input",
            key: "linkman",
            span: 12,
            defaults: "",
          },
          {
            title: "联系电话",
            fieldType: "input",
            key: "telephone",
            span: 12,
            defaults: "",
          },
          {
            title: "联系地址",
            fieldType: "input",
            key: "address",
            defaults: "",
          },
        ],
        fieldRules: {},
        menuApi: "giftManage",
        detailFun: "getStoreDetails", //礼品详情接口
      };
    },
  },
  created() {
    this.getStoreList();
  },
  methods: {
    // 分页获取兑换记录列表
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);
      mrzzapi._z.giftManage.getExchangeList(this.pageOpitons).then((res) => {
        if (res.code === 200) {
          this.datas = res.data.list;
          this.total = res.data.total;
        }
      }).catch(() => {
        this.$message.error("获取兑换记录失败");
      }).finally(() => {
        this.$store.commit("user/SET_TABLELOADING", false);
      });
    },
    getData(val) {
      if (val) {
        this.pageOpitons = val;
        this.pageOpitons.type = 1;
        this.getDatas();
      }
    },

    remoteMethod(name) {
      if (name != "") {
        this.getStoreList(name);
      } else {
        this.storeList = [];
      }
    },

       // 提交更换门店表单
       submitStoreForm() {
      this.$refs.storeFormRef.validate((valid) => {
        if (valid) {
          let obj = {
            id: this.storeForm.id,
            fansStoreId: this.storeForm.storeId,
          };
          this.btnLoading = true;
          subapi._w.integralManage.updateStoreById(obj).then((res) => {
            if (res.err === 0) {
              this.changeStoreDialog = false;
              this.getDatas();
              this.storeForm.storeId = "";
              this.$message.success(res.msg);
            } else {
              this.$message.error(res.msg);
            }
            this.btnLoading = false;
          });
        } else {
          this.btnLoading = false;
          this.$message.error("请选择门店");
        }
      });
    },
      // 获取所有门店
      getStoreList(name) {
      this.selectLoading = true;
      subapi._w.activityManage
        .getStoreList({ currpage: 1, name, pagesize: 500 })
        .then((res) => {
          if (res.err === 0) {
            this.storeList = res.data.list;
            this.selectLoading = false;
          }
        });
    },
    // 发送到货消息
    sendArrivalMsg(obj) {
      subapi._w.giftManage.sendArrivalMsg(obj).then((res) => {
        if (res.err === 0) {
          if (res.data) {
            this.$message.success("发送成功!");
            this.getDatas();
          } else {
            this.$message.error("用户拒绝接收消息,发送失败!");
          }
        }
      });
    },
    clearStoreForm() {
      this.$refs.storeFormRef.resetFields();
    },
    // 导入excel
    upLoadExcel() {
      this.isShowFooter = true;
      // this.drawOptions =
      this.$nextTick(() => {
        this.$refs.uploadExcelRef.openDialog({});
      });
      // this.$refs.tablePageRef.upLoadExcel();
    },
    // statusChange() {
    //   this.pageOpitons.currpage = 1;
    //   this.pageOpitons.pagesize = 10;
    //   this.pageOpitons.exchangeStatus = this.exchangeStatus;
    //   this.getDatas();
    // },
    formatDateTime,
  },
};
</script>
<style lang="scss" scoped>
.userTag_main {
  padding: 0 14px;
}
</style>
