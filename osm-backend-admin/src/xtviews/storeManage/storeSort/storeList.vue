<template>
  <div class="publishRecord_main">
    <el-dialog
      title="门店明细"
      :close-on-click-modal="false"
      :visible.sync="rankingDialog"
      width="1000px"
    >
      <!-- table表格 -->
      <xt-table
        :columns="column1"
        :data="datas"
        :total="total"
        :maxheight="500"
        :isShowPagination="true"
        @on-change="getData"
      >
      </xt-table>
    </el-dialog>
  </div>
</template>

<script>
import subapi from "@/api/subapi";
import XtTable from "_c/XtTable/index";
export default {
  props: {},
  data() {
    return {
      total: 0,
      datas: [],
      rankingDialog: false, //弹窗
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
    };
  },
  computed: {
    column1() {
      let arr = [
        {
          title: "店铺名称",
          key: "name",
          minWidth: 200,
          align: "center",
          searchable: true,
        },
        {
          title: "门店ID",
          key: "relationId",
          minWidth: 120,
          align: "center",
          sortable: true,
          searchable: true,
          formatter: function (row) {
            return row.relationId ? row.relationId : "暂无";
          },
        },
        {
          title: "联系地址",
          key: "address",
          minWidth: 200,
          align: "center",
          showOverflowTooltip: true,
          searchable: false,
        },
        {
          title: "联系人",
          key: "linkman",
          width: 120,
          align: "center",
          searchable: false,
        },
        {
          title: "联系电话",
          key: "telephone",
          width: 120,
          align: "center",
          searchable: false,
        },
      ];
      return arr;
    },
  },
  created() {},
  mounted() {},
  watch: {},
  methods: {
    openDialog(val) {
      this.pageOpitons.sortStoreGroup = val;
      this.rankingDialog = true;
      this.getDatas();
    },
    //分页获取排行榜列表
    getDatas() {
      this.$store.commit("user/SET_MINITABLELOADING", true);
      subapi._w.storeManage.getStorePageList(this.pageOpitons).then((res) => {
        if (res.err === 0) {
          this.$store.commit("user/SET_MINITABLELOADING", false);
          this.datas = res.data.list;
          this.total = res.data.total;
        }
      });
    },
    getData(val) {
      if (val) {
        Object.assign(this.pageOpitons, val);
        this.getDatas();
      }
    },
  },
  components: {
    XtTable,
  },
};
</script>