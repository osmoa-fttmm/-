/**
  问卷管理
 */
<template>
  <div class="roleManage_main" v-if="isAdd">
    <div class="title">问卷管理</div>
    <xt-table-page
      class="xt_table_page"
      :columns="columns"
      :data="datas"
      :total="total"
      tableTitle="问卷列表"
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
          >新增问卷</el-button
        >
      </template>
    </xt-table-page>
  </div>
  <AddActivity :actParams="actParams" @closeForm="isAdd = true" v-else />
</template>

<script>
import common from "../mixins/common";
import XtTablePage from "_c/XtTablePage/index";
import AddActivity from "./addQuestion.vue";
export default {
  components: { XtTablePage, AddActivity },
  mixins: [common],
  data() {
    return {
      routeData: { name: "activityManage_question_index" },
      actParams: {
        type: 5,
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
        this.pageOpitons.type = 5;
        this.getDatas();
      }
    },
    // 新增活动
    addAct() {
      this.isAdd = false;
      this.actParams = {
        id: "s",
        type: 5,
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
