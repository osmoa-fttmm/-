/**
 * 开单助手订单配置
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
      routeData: { name: "diyCRM_orderConfig" },
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
      dialogTitle: "",
      loading: false,
    };
  },
  computed: {
    // computed是界于created和mounted之间发生的，此时正是页面进行渲染的时候
    columns() {
      let arr = [
        {
          title: "订单编号",
          key: "orderno",
          minWidth: 180,
          align: "center",
          link: false,
          searchable: true,
        },
        {
          title: "订单状态",
          key: "orderstatus",
          width: 120,
          align: "center",
          searchable: true,
          selectlist:[
            {name:'正常',value:'1'},
            {name:'取消',value:'2'}
          ],
          formatter: function (row) {
            return `<span style="color:${
              row.orderstatus == 1 ? "#0081ff" : "#f37b1d"
            }">${row.orderstatus == 1 ? "正常" : "取消"}</span>`;
          },
        },
        {
          title: "BA-openid",
          key: "openid",
          minWidth: 180,
          align: "center",
          searchable: true,
        },
        {
          title: "门店",
          key: "storeName",
          minWidth: 180,
          align: "center",
          searchable: true,
        },
        {
          title: "BA-姓名",
          key: "baname",
          minWidth: 180,
          align: "center",
          searchable: true,
        },
        {
          title: "BA-手机号",
          key: "phone",
          minWidth: 180,
          align: "center",
          searchable: true,
        },
        {
          title: "消费者-姓名",
          key: "customername",
          minWidth: 180,
          align: "center",
          searchable: true,
        },
        {
          title: "消费者-手机号",
          key: "customerphone",
          minWidth: 180,
          align: "center",
          searchable: true,
        },
        {
          title: "订单金额-应收（元）",
          key: "totalprice",
          width: 120,
          align: "center",
        },
        {
          title: "订单金额-实收（元）",
          key: "actualtotalprice",
          width: 120,
          align: "center",
        },
        {
          title: "正品数量",
          key: "normalnum",
          width: 120,
          align: "center",
        },
        {
          title: "赠品数量",
          key: "sentnum",
          width: 120,
          align: "center",
        },
        {
          title: "订单创建时间",
          key: "createAt",
          minWidth: 180,
          align: "center",
          searchable: true,
          searchtype: "daterange",
          formatter: function (row) {
            return formatDateTime(row.createAt);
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
                    this.$refs.suborderdetailRef.openDialog(params.row.orderno);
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
      subapi._w.diyCRMManage.getPageList(this.pageOpitons).then((res) => {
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
      subapi._w.diyCRMManage.exportWechatDiyorder(vars).then((res) => {
        const link = document.createElement("a");
        let blob = new Blob([res], { type: "application/vnd.ms-excel" });
        link.style.display = "none";
        link.href = URL.createObjectURL(blob);
        link.download = `开单助手订单记录.xlsx`;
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
