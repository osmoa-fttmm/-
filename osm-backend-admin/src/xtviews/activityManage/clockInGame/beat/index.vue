/**
 * 敲击记录配置
 */
<template>
  <div class="userTag_main">
    <div class="title">敲击记录管理</div>
    <xt-table-page class="xt_table_page" :columns="columns" :data="datas" :total="total" tableTitle="敲击记录列表" :route-data="routeData" :buttons-in-row="false" :showPageSize="false" @on-change="getData"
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
      routeData: { name: "activityManage_clockInGame_beat_index" },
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
          title: "敲击时间",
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
          title: "敲击次数",
          key: "beatCount",
          minWidth: 180,
          align: "center",
          formatter: function (row) {
            return `<span>${row.beatCount ? row.beatCount : "0"}</span>`;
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
      subapi._w.clockInGame.getBeatPageList(this.pageOpitons).then((res) => {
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
        // 如果有startTime 和 endTime 则转换成 createAt 和 endAt
        // if (val.startTime && val.endTime) {
        //   this.pageOpitons.createAt = val.startTime;
        //   this.pageOpitons.endAt = val.endTime;
        //   delete this.pageOpitons.startTime;
        //   delete this.pageOpitons.endTime;
        // }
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
      subapi._w.clockInGame.exportBeat(vars).then((res) => {
        const link = document.createElement("a");
        let blob = new Blob([res], { type: "application/vnd.ms-excel" });
        link.style.display = "none";
        link.href = URL.createObjectURL(blob);
        link.download = `敲击记录.xlsx`;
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
