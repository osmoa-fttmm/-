/**
 * 奖励记录配置
 */
<template>
  <div class="userTag_main">
    <div class="title">奖励记录管理</div>
    <xt-table-page class="xt_table_page" :columns="columns" :data="datas" :total="total" tableTitle="奖励记录列表" :route-data="routeData" :buttons-in-row="false" :showPageSize="false" @on-change="getData"
     >
      <template slot="tableHeaderRight">
        <el-button size="mini" type="primary" @click="onExport"
          >导出记录</el-button
        >
      </template>
    </xt-table-page>
  </div>
</template>

<script>
import subapi from "@/api/subapi";
import XtTablePage from "_c/XtTablePage/index";
import { formatDateTime } from "@/utils/utils.js";

export default {
  components: {
    XtTablePage
  },
  data() {
    return {
      total: 0,
      id: "",
      datas: [],
      routeData: { name: "activityManage_clockInGame_prize_index" },
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
      loading: false,
    };
  },
  computed: {
    columns() {
      let arr = [
        {
          title: "openid",
          key: "openid",
          minWidth: 120,
          align: "center",
          searchable: true,
        },
        {
          title: "昵称",
          key: "nickName",
          minWidth: 180,
          align: "center",
          searchable: true,
        },
        {
          title: "手机号",
          key: "phone",
          minWidth: 180,
          align: "center",
          searchable: true,
        },
        {
          title: "获得时间",
          key: "createAt",
          minWidth: 180,
          align: "center",
          searchable: true,
          searchtype: "daterange",
          formatter: function (row) {
            return `<span>${row.createAt ? formatDateTime(row.createAt) : "-"}</span>`;
          },
        },
        {
          title: "类型",
          key: "giftCategory",
          width: 120,
          align: "center",
          searchable: true,
          selectlist:[
            {name:'福卡',value:'1'},
            {name:'珍珠币',value:'2'},
            {name:'合成大福卡',value:'3'}
          ],
          formatter: function (row) {
            return `<span class="el-tag el-tag--medium ${row.giftCategory == '1' ? "el-tag--success" : row.giftCategory == '2' ? "el-tag--info" : "el-tag--infp"}">${row.giftCategory == '1' ? "福卡" : row.giftCategory == '2' ? "珍珠币" : "合成大福卡"}</span>`;
          },
        },
        {
          title: "福卡名称",
          key: "name",
          minWidth: 180,
          align: "center",
          searchable: true,
          formatter: function (row) {
            if (row.giftCategory != '1') {
              return `<span>-</span>`;
            }
            return `<span>${row.name ? row.name : "-"}</span>`;
          },
        },
        {
          title: "福卡来源",
          key: "isGive",
          width: 120,
          align: "center",
          formatter: function (row) {
            return `<span class="el-tag el-tag--medium ${row.isGive == '1' ? "el-tag--success" :  "el-tag--info"}">${row.isGive == '1' ? '赠送获得' : "敲蚌获得"}</span>`;
          },
        },
        {
          title: "福卡是否已使用",
          key: "isUsed",
          width: 120,
          align: "center",
          formatter: function (row) {
            return `<span class="el-tag el-tag--medium ${row.isUsed == '1' ? "el-tag--success" :  "el-tag--info"}">${row.isUsed == '1' ? '是' : "否"}</span>`;
          },
        },
        {
          title: "珍珠币数量",
          key: "score",
          minWidth: 180,
          align: "center",
          formatter: function (row) {
            return `<span>${row.score ? row.score : "-"}</span>`;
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
        }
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
      subapi._w.clockInGame.getAwardedPageList(this.pageOpitons).then((res) => {
        if (res.err === 0) {
          this.$store.commit("user/SET_TABLELOADING", false);
          this.datas = res.data.list;
          this.total = res.data.total;
          this.total = parseInt(res.data.total) ;
          console.log(this.total);
        }
      });
    },
    getData(val) {
      if (val) {
        this.pageOpitons.currpage = val.currpage
        this.pageOpitons.pagesize = val.pagesize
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
      subapi._w.clockInGame.exportAwarded(vars).then((res) => {
        const link = document.createElement("a");
        let blob = new Blob([res], { type: "application/vnd.ms-excel" });
        link.style.display = "none";
        link.href = URL.createObjectURL(blob);
        link.download = `奖励记录.xlsx`;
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
}
</style>
