/**
 * 礼品橱窗配置
 */
<template>
  <div class="userTag_main">
    <div class="title">商品橱窗</div>
    <xt-table-page
      class="xt_table_page"
      :columns="columns"
      :data="datas"
      :total="total"
      tableTitle="商品列表"
      :route-data="routeData"
      :buttons-in-row="false"
      :showPageSize="false"
      @on-change="getData"
    >
      <template slot="tableHeaderRight">
        <el-button size="mini" type="primary" @click="addSpecifications"
          >新增规格</el-button
        >
      </template>
    </xt-table-page>
    <!-- 新增/编辑 -->
    <addSpecifications
      ref="addSpecificationsRes"
      :drawDialogOptions="drawDialogOptions"
      :isShowFooter="isShowFooter"
      @on-success="getDatas"
    />
    <addSpecifications ref="shareConfigRef" :drawDialogOptions="shareOptions" />
  </div>
</template>

<script>
import subapi from "@/api/subapi";
import XtTablePage from "_c/XtTablePage/index";
import { formatDateTime, copyUsername } from "@/utils/utils.js";
import addSpecifications from "@/xtcomponents/DrawDialog";
export default {
  components: { XtTablePage, addSpecifications },
  data() {
    return {
      total: 0,
      id: "",
      datas: [],
      loadingUrlShort: false,
      autoReplyList: {},
      isShowFooter: false,
      routeData: { name: "payMall_specificationsConfig" },
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
      dialogTitle: "",
      loading: false,
    };
  },
  computed: {
    columns() {
      let arr = [
        {
          title: "规格名称",
          key: "specificationName",
          minWidth: 180,
          align: "center",
          link: true,
          searchable: true,
          eventHandler: (e) => {
            this.dialogTitle = "规格详情";
            this.isShowFooter = true;
            this.$refs.addSpecificationsRes.openDialog(e);
          },
        },
        {
          title: "上架情况",
          key: "shelfAvailability",
          width: 120,
          align: "center",
          searchable: true,
          selectlist:[
            {name:'上架',value:'1'},
            {name:'下架',value:'2'}
          ],
          formatter: function (row) {
            return `<span style="color:${
              row.shelfAvailability == 1 ? "#59C23A" : "#F56C6C"
            }">${row.shelfAvailability == 1 ? "上架" : "下架"}</span>`;
          },
        },
        {
          title: "状态",
          key: "delFlag",
          width: 120,
          align: "center",
          searchable: true,
          selectlist:[
            {name:'正常',value:'0'},
            {name:'删除',value:'1'}
          ],
          formatter: function (row) {
            return `<span style="color:${
              row.delFlag == 0 ? "#59C23A" : "#F56C6C"
            }">${row.delFlag == 0 ? "正常" : "删除"}</span>`;
          },
        },
        {
          title: "开始上线时间",
          key: "startTime",
          minWidth: 180,
          align: "center",
        },
        {
          title: "结束上线时间",
          key: "endTime",
          minWidth: 180,
          align: "center",
        },
        {
          title: "支付参数",
          key: "dealerConfigurationId",
          minWidth: 180,
          align: "center",
        },
        {
          title: "关联商品id",
          key: "goodsId",
          minWidth: 180,
          align: "center",
        },
        {
          title: "价格（元）",
          key: "price",
          minWidth: 180,
          align: "center",
        },
        {
          title: "预设库存",
          key: "presetStock",
          minWidth: 180,
          align: "center",
        },
        {
          title: "当前剩余库存",
          key: "surplusStock",
          minWidth: 180,
          align: "center",
        },
        {
          title: "操作",
          key: "handleBtn",
          minWidth: 300,
          align: "center",
          render: (h, params) => {
            let btns = [];
            let btn1 = h(
              "el-button",
              {
                props: { size: "mini", type: "text" },
                on: {
                  click: () => {
                    this.$confirm(
                      params.row.shelfAvailability == 1
                        ? "确定下架该规格?"
                        : "确定上架该规格?",
                      "提示",
                      {
                        confirmButtonText: "确定",
                        cancelButtonText: "取消",
                        type: "warning",
                      }
                    )
                      .then(() => {
                        let obj = {
                          id: params.row.id,
                          shelfAvailability: params.row.shelfAvailability == 1 ? 2 : 1,
                        };
                        this.setOnlineOrOfflineGift(obj);
                      })
                      .catch(() => {});
                  },
                },
              },
              params.row.shelfAvailability == 1 ? "下架" : "上架"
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
                    this.isShowFooter = false;
                    this.dialogTitle = "编辑规格";
                    this.$refs.addSpecificationsRes.openDialog(params.row);
                  },
                },
              },
              "编辑"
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
                    this.delMyGift(params.row.id);
                  },
                },
              },
              "删除"
            );
            // let btn4 = h(
            //   "el-button",
            //   {
            //     props: {
            //       size: "small",
            //       type: "text",
            //     },
            //     on: {
            //       click: () => {
            //         let obj = {
            //           pathValue: "/pages/home/index",
            //           queryPath: "/packagePerson/pages/shop/product",
            //           param: params.row.id,
            //         };
            //         this.creatUrlShort(obj);
            //       },
            //     },
            //   },
            //   "商品短链"
            // );
            // btns = [btn0, btn1, btn2, btn3, btn4];
            btns = [ btn1, btn2, btn3];
            return h("div", btns);
          },
        },
      ];
      return arr;
    },
    // 弹窗表单配置
    drawDialogOptions() {
      return {
        width: "30%",
        title: this.dialogTitle,
        direction: "rtl",
        modal: true,
        labelPosition: "top",
        fieldList: [
          {
            title: "规格名称",
            fieldType: "input",
            key: "specificationName",
            span: 12,
            defaults: "",
          },
          {
            title: "规格上线时间",
            fieldType: "datetimerange",
            key: "timeLimit",
            defaults: [],
          },
          {
            title: "预设库存",
            fieldType: "input",
            key: "presetStock",
            span: 12,
            defaults: "",
          },
          {
            title: "关联商品id",
            fieldType: "input",
            key: "goodsId",
            span: 12,
            defaults: "",
          },
          {
            title: "支付参数",
            fieldType: "input",
            key: "dealerConfigurationId",
            span: 12,
            defaults: "",
          },
          {
            title: "规格价格",
            fieldType: "input",
            key: "price",
            span: 12,
            defaults: "",
          },
          {
            title: "是否立即上架",
            fieldType: "radio",
            key: "shelfAvailability",
            defaults: "",
            radioOptions: [
              {
                name: "上架",
                label: "1",
              },
              {
                name: "不上架",
                label: "2",
              },
            ],
          },
        ],
        //校验字段
        fieldRules: {

          startTime: [{ required: true, message: "请选择开始时间" }],
          endTime: [{ required: true, message: "请选择结束时间" }],
          shelfAvailability: [{ required: true, message: "请选择是否上架" }],
          // timeLimit:[{ required: true, message: "请选择礼品兑换时间" }],
          specificationName: [
            { required: true, message: "请输入规格名称" },
            { max: 20, message: "不能超过 20 个字符", trigger: "blur" },
          ],
          dealerConfigurationId: [{ required: true, message: "请输入支持参数" }],
          goodsId: [{ required: true, message: "请输入商品id" }],
          price: [{ required: true, message: "请输入规格价格" }],
          presetStock: [{ required: true, message: "请输入预设库存" }],
        },
        menuApi: "payMallManage",
        submitFun: "addOrUpPayMallSpecifications", //提交接口
        detailFun: "getPayMallSpecificationsDetail", //规格详情接口
      };
    },
    shareOptions() {
      let obj = {
        width: 500,
        title: "分享配置",
        direction: "rtl",
        modal: true,
        labelPosition: "top",
        fieldList: [
          {
            title: "在线商城海报标题",
            fieldType: "input",
            key: "integralExchangePosterTitle",
            defaults: "",
          },
          {
            title: "在线商城海报图(尺寸:520*572,注:572为最高高度,可减小)",
            fieldType: "pic",
            key: "integralExchangePosterPicture",
            defaults: "",
            picOptions: {
              action: this.$baseUrl + "core/sys/upload",
            },
          },
          {
            title: "在线商城分享标题",
            fieldType: "input",
            key: "integralExchangeShareTitle",
            defaults: "",
          },
          {
            title: "在线商城分享图(尺寸660*528)",
            fieldType: "pic",
            key: "integralExchangerSharePicture",
            defaults: "",
            picOptions: {
              action: this.$baseUrl + "core/sys/upload",
            },
          },
          {
            title: "",
            fieldType: "hidden",
            key: "type",
            defaults: "1",
          },
        ],
        //校验字段
        fieldRules: {
          integralExchangePosterTitle: [
            { required: true, message: "请输入在线商城海报标题" },
          ],
          integralExchangeShareTitle: [
            { required: true, message: "请输入在线商城分享标题" },
          ],
          integralExchangerSharePicture: [
            { required: true, message: "请选择在线商城分享图" },
          ],
          integralExchangePosterPicture: [
            { required: true, message: "请选择在线商城海报图" },
          ],
        },
        menuApi: "integralManage",
        submitFun: "addOrUpIntegralExchangeShare", //提交接口
        detailFun: "getDetailIntegralExchangeShare", //详情接口
      };
      return obj;
    },
  },
  created() {
    // this.getListTemplate();
  },
  methods: {
    //分页获取规格列表
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);
      subapi._w.payMallManage.getSpecificationsList(this.pageOpitons).then((res) => {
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
    creatUrlShort(obj) {
      if (this.loadingUrlShort) return;
      this.loadingUrlShort = true;
      subapi._w.activityManage.bindingUrlLink(obj).then((res) => {
        if (res.err === 0) {
          this.copyUsername(res.data);
          this.loadingUrlShort = false;
        } else {
          this.$message.error(res.msg);
        }
      });
    },
    //删除规格
    delMyGift(id) {
      this.$confirm("此操作将永久删除该商品, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          subapi._w.payMallManage.delPayMallSpecifications({ id }).then((res) => {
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
    //上下架礼品
    setOnlineOrOfflineGift(obj) {
      subapi._w.payMallManage.setOnlineOrOfflinePayMallSpecifications(obj).then((res) => {
        if (res.err === 0) {
          this.$message.success(res.msg);
          this.getDatas();
        } else {
          this.$message.error(res.msg);
        }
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
    copyShortUrl() {
      let obj = {
        pathValue: "/pages/home/index",
        queryPath: "/packagePerson/pages/shop/list",
      };
      subapi._w.activityManage.bindingUrlLink(obj).then((res) => {
        if (res.err === 0) {
          this.copyUsername(res.data);
        }
      });
    },
    //新增Gift
    addSpecifications() {
      this.dialogTitle = "新增商品";
      this.isShowFooter = false;
      this.$refs.addSpecificationsRes.openDialog();
    },
    shareConfig() {
      this.$refs.shareConfigRef.openDialog({
        id: "3e17804d7aeb454a98c3a910ad72cc02",
      });
    },
    closeForm(ref) {
      this.$refs[ref].resetFields();
    },
    formatDateTime,
    copyUsername,
  },
};
</script>
<style lang="scss" scoped>
.userTag_main {
  padding: 0 14px;
}
</style>
