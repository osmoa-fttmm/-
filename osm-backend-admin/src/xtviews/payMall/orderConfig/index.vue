/**
 * 在线商城订单配置
 */
<template>
  <div class="userTag_main">
    <div class="title">订单明细</div>
    <!-- 表格 -->
    <xt-table-page
      class="xt_table_page"
      :columns="columns"
      :data="datas"
      :total="total"
      tableTitle="订单列表"
      :route-data="routeData"
      :buttons-in-row="false"
      :showPageSize="false"
      @on-change="getData"
    >
      <template slot="tableHeaderRight">
        <el-button size="mini" type="primary" @click="onExport"
          >导出订单</el-button
        >
      </template>
    </xt-table-page>
    <!-- 新增/编辑 -->
    <addOrder
      ref="addOrderRes"
      :drawDialogOptions="drawDialogOptions"
      :isShowFooter="isShowFooter"
      @on-success="getDatas"
    />
    <Suborderdetail ref="suborderdetailRef" />
  </div>
</template>

<script>
import subapi from "@/api/subapi";
import XtTablePage from "_c/XtTablePage/index";
import Suborderdetail from './suborderdetail.vue';
import { formatDateTime, copyUsername } from "@/utils/utils.js";
import addOrder from "@/xtcomponents/DrawDialog";
import { OrderstateType } from "@/utils/formatterConfig.js";
export default {
  components: { XtTablePage, Suborderdetail,addOrder  },
  data() {
    // 一般用来存放vue中的变量，通过return将数据返回到created中
    return {
      total: 0,
      id: "",
      datas: [],
      loadingUrlShort: false,
      autoReplyList: {},
      isShowFooter: false,
      routeData: { name: "paylMall_orderConfig" },
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
      dialogTitle: "",
      loading: false,
      orderstateList: [
        {
          name: "待支付",
          value: "0",
        },
        {
          name: "已支付/待发货/待提货",
          value: "1",
        },
        {
          name: "已发货",
          value: "2",
        },
        {
          name: "已完成",
          value: "3",
        },
        {
          name: "已退款",
          value: "4",
        }
      ],
    };
  },
  computed: {
    // computed是界于created和mounted之间发生的，此时正是页面进行渲染的时候
    columns() {
      let arr = [
        {
          title: "订单编号",
          key: "orderSn",
          minWidth: 180,
          align: "center",
          link: true,
          searchable: true,
          eventHandler: (e) => {
            this.dialogTitle = "商品详情";
            this.isShowFooter = true;
            this.$refs.addOrderRes.openDialog(e);
          },
        },
        {
          title: "下单用户openid",
          key: "userId",
          minWidth: 180,
          align: "center",
          searchable: true,
        },
        {
          title: "站点",
          key: "specificationName",
          minWidth: 180,
          align: "center",
          searchable: true,
        },
        {
          title: "配送方式",
          key: "orderType",
          width: 120,
          align: "center",
          searchable: true,
          selectlist:[
            {name:'快递配送',value:'1'},
            {name:'到店自提',value:'2'}
          ],
          formatter: function (row) {
            return row.orderType == 1
              ? '<span class="status-tag status-tag--primary">快递配送</span>'
              : '<span class="status-tag status-tag--warning">到店自提</span>';
          },
        },
        {
          title: "订单状态",
          key: "orderstate",
          width: 120,
          align: "center",
          searchable: true,
          selectlist:this.orderstateList,
          formatter: function (row) {
            return OrderstateType[row.orderstate];
          },
        },
        {
          title: "订单金额",
          key: "amount",
          width: 120,
          align: "center",
        },
        {
          title: "快递单号",
          key: "emsCode",
          minWidth: 180,
          align: "center",
          searchable: true,
        },
        {
          title: "收件人手机号",
          key: "mobile",
          minWidth: 180,
          align: "center",
          searchable: true,
        },
        {
          title: "订单创建时间",
          key: "createAt",
          minWidth: 180,
          align: "center",
          formatter: function (row) {
            return formatDateTime(row.createAt);
          },
        },
        {
          title: "订单支付时间",
          key: "payAt",
          minWidth: 180,
          align: "center",
          formatter: function (row) {
            return formatDateTime(row.payAt);
          },
        },
        {
          title: "订单退款时间",
          key: "refundAt",
          minWidth: 180,
          align: "center",
          formatter: function (row) {
            return formatDateTime(row.payAt);
          },
        },
        {
          title: "操作",
          key: "handleBtn",
          width: 100,
          align: "center",
          render: (h, params) => {
            return (
              <span>
                <el-button
                  type="text"
                  onClick={() => {
                    this.$refs.suborderdetailRef.openDialog(params.row.id);
                  }}
                >
                  订单明细
                </el-button>
              </span>
            );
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
            title: "订单编号",
            fieldType: "input",
            key: "orderSn",
            span: 12,
            defaults: "",
          },
          {
            title: "用户openid",
            fieldType: "input",
            key: "userId",
            span: 12,
            defaults: "",
          },
          {
            title: "配送方式",
            fieldType: "select",
            key: "orderType",
            span: 12,
            selectOptions: {
              list: [
                {
                  label: "快递配送",
                  value: "1",
                },
                {
                  label: "到店自提",
                  value: "2",
                },
              ],
              multiple: false,
            },
            defaults: "",
          },
          {
            title: "站点",
            fieldType: "input",
            key: "specificationName",
            span: 12,
            defaults: "",
          },
          {
            title: "订单状态",
            fieldType: "select",
            key: "orderstate",
            selectOptions: {
              list: [
                {
                  label: "待支付",
                  value: 0,
                },
                {
                  label: "已支付/待发货/待提货",
                  value: 1,
                },
                {
                  label: "已发货",
                  value: 2,
                },
                {
                  label: "已完成/已核销",
                  value: 3,
                },
                {
                  label: "已退款",
                  value: 4,
                },
              ],
              multiple: false,
            },
            defaults: "",
          },
          {
            title: "收件地址：省份",
            fieldType: "input",
            key: "province",
            span: 12,
            defaults: [],
          },
          {
            title: "收件地址：城市",
            fieldType: "input",
            key: "city",
            span: 12,
            defaults: [],
          },
          {
            title: "收件地址：区县",
            fieldType: "input",
            key: "area",
            span: 12,
            defaults: [],
          },
          {
            title: "收件地址：详细地址",
            fieldType: "input",
            key: "address",
            defaults: [],
          },
          {
            title: "收件地址：姓名",
            fieldType: "input",
            key: "receiver",
            span: 12,
            defaults: [],
          },
          {
            title: "收件地址：手机号",
            fieldType: "input",
            key: "mobile",
            span: 12,
            defaults: [],
          },
          {
            title: "到店信息：门店id",
            fieldType: "input",
            key: "storeid",
            span: 12,
            defaults: [],
          },
          {
            title: "到店信息：门店名称",
            fieldType: "input",
            key: "storename",
            span: 12,
            defaults: [],
          },
          {
            title: "订单创建时间",
            fieldType: "input",
            key: "createAt",
            defaults: [],
          },
          {
            title: "订单支付时间",
            fieldType: "input",
            key: "payAt",
            defaults: [],
          },
          {
            title: "订单退款时间",
            fieldType: "input",
            key: "refundAt",
            defaults: [],
          },
          
        ],
        menuApi: "payMallManage",
        detailFun: "getPaymallOrderDetail", //礼品详情接口
      };
    },
  },
  created() {
    // 只会执行一次 created是最先执行的，它是一个生命周期，也叫钩子函数，页面还没加载完毕时发送请求，初始化data里的值
  },
  mounted() {
    // mounted是在页面加载完毕后执行的，此时页面已经渲染完成，通常用于存放需要渲染的内容
    // this.getDatas();
  },
  methods: {
    // methods用来写相关模块的函数以及功能的实现，格式为async+方法名，通常通过发送请求请求到后台数据

    //分页获取礼品橱窗列表
    getDatas() {

      this.$store.commit("user/SET_TABLELOADING", true);
      subapi._w.payMallManage.getOrderPageList(this.pageOpitons).then((res) => {
        if (res.err === 0) {
          // console.log( res.data.list);
          this.$store.commit("user/SET_TABLELOADING", false);
          this.datas = res.data.list;
          this.total = res.data.total;
        }
      });
    },
    getData(val) {
      if (val) {
        console.log(val);
        this.pageOpitons = val;
        this.getDatas();
      }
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
      subapi._w.payMallManage.exportNewOrderData(vars).then((res) => {
        const link = document.createElement("a");
        let blob = new Blob([res], { type: "application/vnd.ms-excel" });
        link.style.display = "none";
        link.href = URL.createObjectURL(blob);
        link.download = `订单记录.xlsx`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      });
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
