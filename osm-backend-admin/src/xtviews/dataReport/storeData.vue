<template>
  <div class="dataReport_main">
    <el-tabs type="border-card">
      <el-tab-pane label="省市门店汇总排名">
        <div class="btnBox">
          <el-button type="primary" size="mini" @click="doExport('exportProvinceOrCity','省市门店总排名表')"
            >导出数据</el-button
          >
        </div>
        <xt-table :columns="column1" :data="data1" :maxheight="maxheight"> </xt-table>
      </el-tab-pane>
      <el-tab-pane label="门店粉丝量排名">
        <div class="btnBox">
          <el-button type="primary" size="mini" @click="doExport('exportStoreRelated','门店粉丝量排名表',{type:1})"
            >导出数据</el-button
          >
        </div>
        <xt-table :columns="column2" :data="data2" :maxheight="maxheight"> </xt-table>
      </el-tab-pane>
      <el-tab-pane label="门店累计核销产品件数排名"
        ><div class="btnBox">
          <el-button type="primary" size="mini" @click="doExport('exportStoreRelated','门店累计核销产品件数排名表',{type:2})"
            >导出数据</el-button
          >
        </div>
        <xt-table :columns="column3" :data="data3" :maxheight="maxheight"> </xt-table>
      </el-tab-pane>
      <el-tab-pane label="累计在该门店消耗珍珠币排名"
        ><div class="btnBox">
          <el-button type="primary" size="mini" @click="doExport('exportStoreRelated','门店累计消耗珍珠币排名表',{type:3})"
            >导出数据</el-button
          >
        </div>
        <xt-table :columns="column4" :data="data4" :maxheight="maxheight"> </xt-table
      ></el-tab-pane>
    </el-tabs>
  </div>
</template>

<script>
import subapi from "@/api/subapi";
import XtTable from "_c/XtTable/index";
import common from "./mixins/common";
export default {
  props: {},
  mixins: [common],
  data() {
    return {
      data1: [],
      data2: [],
      data3: [],
      data4: [],
      maxheight: 0,
    };
  },
  computed: {
    column1() {
      let arr = [
        {
          title: "省",
          key: "province",
          minWidth: 180,
          align: "center",
        },
        {
          title: "门店总数",
          key: "provinceCount",
          minWidth: 180,
          sortable: true,
          align: "center",
        },
        {
          title: "市",
          key: "city",
          minWidth: 180,
          align: "center",
        },
        {
          title: "门店总数",
          key: "cityCount",
          minWidth: 180,
          sortable: true,
          align: "center",
        },
      ];
      return arr;
    },
    column2() {
      let arr = [
        {
          title: "门店名称",
          key: "name",
          minWidth: 180,
          align: "center",
        },
        {
          title: "绑定粉丝数量",
          key: "bindingCount",
          minWidth: 180,
          sortable: true,
          align: "center",
        },
      ];
      return arr;
    },
    column3() {
      let arr = [
        {
          title: "门店名称",
          key: "name",
          minWidth: 180,
          align: "center",
        },
        {
          title: "门店累计核销产品数量",
          key: "storeCount",
          minWidth: 180,
          sortable: true,
          align: "center",
        },
      ];
      return arr;
    },
    column4() {
      let arr = [
        {
          title: "门店名称",
          key: "name",
          minWidth: 180,
          align: "center",
        },
        {
          title: "门店累计消耗珍珠币数量",
          key: "integralCount",
          minWidth: 180,
          sortable: true,
          align: "center",
        },
      ];
      return arr;
    },
  },
  created() {
    this.init();
  },
  mounted() {
    let tabsH = document.querySelector(".el-tabs").offsetHeight;
    this.maxheight = tabsH - 170;
  },
  watch: {},
  methods: {
    init() {
      this.getDatas("data1", "getProvinceOrCity");
      this.getDatas("data2", "getStoreAndFans");
      this.getDatas("data3", "getStoreStatus");
      this.getDatas("data4", "getStoreIntegral");
    },
    getDatas(val1, val2, params = {}) {
      if (val1 == "data1")
        this.$store.commit("user/SET_MINITABLELOADING", true);
      subapi._w.dataManage[val2](params).then((res) => {
        if (res.err === 0) {
          if (val1 == "data1")
            this.$store.commit("user/SET_MINITABLELOADING", false);
          this[val1] = res.data.list;
        }
      });
    },
  },
  components: {
    XtTable,
  },
};
</script>

<style lang="scss" scoped>
.dataReport_main {
  height: 100%;
  padding: 20px 14px 0;
  box-sizing: border-box;
  .el-tabs {
    height: calc(100% - 20px);
    ::v-deep .el-tabs__content {
      height: calc(100% - 40px);
      overflow-y: auto;
      padding: 15px;
    }
  }
  .btnBox {
    margin-bottom: 15px;
    text-align: right;
  }
}
</style>
