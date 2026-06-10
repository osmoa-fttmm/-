<template>
  <div class="roleManage_main" v-if="isAdd">
    <div class="title">拉新管理</div>
    <xt-table-page
      class="xt_table_page"
      :columns="columns"
      :data="datas"
      :total="total"
      tableTitle="拉新列表"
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
          @click="addConfig"
          >拉新活动奖励配置</el-button
        >
        <el-button
          style="margin-left: 16px"
          type="primary"
          size="mini"
          @click="addAct"
          >新增限时拉新</el-button
        >
      </template>
    </xt-table-page>
    <PullNewList ref="pullNewListRef" />
  </div>
  <AddActivity :actParams="actParams" @closeForm="isAdd = true" v-else />
</template>

<script>
import common from "../mixins/common";
import PullNewList from "./pullNewRecord.vue";
import XtTablePage from "_c/XtTablePage/index";
import AddActivity from "../components/addActivity";
export default {
  components: { XtTablePage, AddActivity, PullNewList },
  mixins: [common],
  data() {
    return {
      routeData: { name: "activityManage_pullNew_index" },
      actParams: {
        type: 3,
        id: "",
      },
    };
  },
  created() {},
  methods: {
    getData(val) {
      if (val) {
        this.pageOpitons = val;
        this.pageOpitons.type = 3;
        this.getDatas();
      }
    },
    // 跳转拉新奖励配置页
    addConfig() {
      this.$router.push({ name: "activityManage_pullNew_configList" });
    },
    // 新增活动
    addAct() {
      this.isAdd = false;
      this.actParams = {
        id: "s",
        type: 3,
        newChoice:"1"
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
