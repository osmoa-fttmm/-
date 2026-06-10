/**
  集赞管理
 */
<template>
  <div class="roleManage_main" v-if="isAdd">
    <div class="title">集赞管理</div>
    <xt-table-page
      class="xt_table_page"
      :columns="columns"
      :data="datas"
      :total="total"
      tableTitle="集赞列表"
      :route-data="routeData"
      :buttons-in-row="false"
      :showPageSize="false"
      @on-change="getData"
    >
      <template slot="tableHeaderRight">
        <el-button
          style="margin-left: 16px"
          type="primary"
          size="mini"
          @click="addAct"
          >新增集赞</el-button
        >
      </template>
    </xt-table-page>
  </div>
  <AddActivity :actParams="actParams" @closeForm="isAdd = true" v-else />
</template>

<script>
import common from "../mixins/common";
import XtTablePage from "_c/XtTablePage/index";
import AddActivity from "../components/addActivity";
export default {
  components: { XtTablePage, AddActivity },
  mixins: [common],
  data() {
    return {
      routeData: { name: "activityManage_praise_index" },
      actParams: {
        type: 2,
        id: "",
      },
    };
  },
  computed: {
  },
  created() {},
  methods: {
    getData(val) {
      if (val) {
        this.pageOpitons = val;
        this.pageOpitons.type = 2;
        this.getDatas();
      }
    },
    // 新增活动
    addAct() {
      this.isAdd = false;
      this.actParams = {
        id: "s",
        type: 2,
      };
    },
  },
};
</script>
<style lang="scss" scoped>
.roleManage_main {
  padding: 0 14px;
}
</style>
