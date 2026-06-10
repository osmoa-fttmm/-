/**
 * 优惠券记录配置
 */
<template>
  <div class="userTag_main" v-if="isAdd && isDetail && isEdit ">
    <div class="title">优惠券记录管理</div>
    <xt-table-page
      class="xt_table_page"
      :columns="columns"
      :data="datas"
      :total="total"
      tableTitle="优惠券记录列表"
      :route-data="routeData"
      :buttons-in-row="false"
      :showPageSize="false"
      @on-change="getData"
      @selectChange="selectChange"
    >
      <template slot="tableHeaderRight">
        <el-button size="mini" type="success" icon="el-icon-circle-plus" @click="AddCouponRecords"
          >手动发放</el-button
        >
        <el-button size="mini" type="primary" icon="el-icon-download" @click="onExport"
          >导出记录</el-button
        >
      </template>
    </xt-table-page>
  </div>
  <AddCouponRecord :actParams="actParams" @closeForm="isAdd = true" v-else-if="!isAdd" />
  <DetailCouponRecord :actParams="actParams" @closeForm="isDetail = true"  v-else-if="!isDetail"/>
  <EditCouponRecord :actParams="actParams" @closeForm="isEdit = true"  v-else-if="!isEdit"/>
</template>

<script>
import subapi from "@/api/subapi";
import XtTablePage from "_c/XtTablePage/index";
import { formatDateTime } from "@/utils/utils.js";
import AddCouponRecord from "./addCouponRecord.vue";
import DetailCouponRecord from "./detailCouponRecord.vue";
import EditCouponRecord from "./editCouponRecord.vue";
export default {
  components: { XtTablePage,AddCouponRecord,DetailCouponRecord,EditCouponRecord },
  data() {
    return {
      total: 0,
      id: "",
      datas: [],
      loadingUrlShort: false,
      autoReplyList: {},
      isShowFooter: false,
      routeData: { name: "diyCRM_couponRecord_index" },
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
      dialogTitle: "",
      loading: false,
      isAdd: true,
      actParams: {
        id: "",
      },
      isDetail: true,
      isEdit: true,
      selectedList: [],
    };
    
  },
  computed: {
    columns() {
      let arr = [
        { title: "", key: "selection", align: "center" },
        {
          title: "券码",
          key: "couponCode",
          minWidth: 180,
          align: "center",
          link: true,
          fixed:"left",
          searchable: true,
          eventHandler: (e) => {
            this.isDetail = false;
            this.actParams = {
              id: e.id,
            };
            
          },
        },
        {
          title: "卡券名称",
          key: "title",
          minWidth: 180,
          align: "center",
          formatter: function (row) {
            return `<span>${row.title ? row.title : "-"}</span>`;
          },
        },
        {
          title: "状态",
          key: "status",
          width: 120,
          align: "center",
          fixed:"left",
          searchable: true,
          selectlist:[
            {name:'待核销',value:'1'},
            {name:'已核销',value:'2'},
            {name:'已过期',value:'3'},
            {name:'已作废',value:'4'}
          ],
          formatter: function (row) {
            return `<span class="el-tag el-tag--medium ${row.status == '1' ? "el-tag--success" : "el-tag--warning"}">
              ${row.status == '1' ? "待核销" : 
                row.status == '2' ? "已核销" :
                row.status == '3' ? "已过期" : "已作废"}</span>`;
          },
        },

        {
          title: "领取会员卡号",
          key: "customerMember",
          searchable: true,
          minWidth: 180,
          align: "center",
          formatter: function (row) {
            return `<span>${row.customerMember ? row.customerMember : "-"}</span>`;
          },
        },
        {
          title: "发券门店",
          key: "sendStoreName",
          minWidth: 180,
          align: "center",
          formatter: function (row) {
            return `<span>${row.sendStoreName ? row.sendStoreName : "-"}</span>`;
          },
        },
        {
          title: "发放时间",
          key: "couponSend",
          minWidth: 180,
          align: "center",
          formatter: function (row) {
            return formatDateTime(row.couponSend);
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
          minWidth: 300,
          align: "center",
          fixed:"right",
          render: (h, params) => {
            let btns = [];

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
                    this.editCouponRecord(params.row.id);
            
                  },
                },
              },
              "核销"
            );
            btns = [ btn2];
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
    //分页获取规格列表
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);
      subapi._w.diyCRMManage.getCouponDetailsPageList(this.pageOpitons).then((res) => {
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

    //新增优惠券记录
    AddCouponRecords() {
      this.isAdd = false;
      this.actParams = {
        id: "s",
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
      subapi._w.diyCRMManage.exportCouponDetails(vars).then((res) => {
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

    editCouponRecord(id) {
      this.isEdit = false;
      this.actParams = {
        id: id,
      };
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
}
</style>
