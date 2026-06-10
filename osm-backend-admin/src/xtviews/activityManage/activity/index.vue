/**
  活动管理
 */
<template>
  <div class="roleManage_main" v-if="isAdd">
    <div class="title">抽奖管理</div>
    <xt-table-page class="xt_table_page" :columns="columns" :data="datas" :total="total" tableTitle="抽奖活动列表"
      :route-data="routeData" :buttons-in-row="false" :showPageSize="false" @on-change="getData">
      <template slot="tableHeaderRight">
        <el-button size="mini" type="primary" @click="upLoadExcel">
          导入excel
        </el-button>
      </template>
      <template slot="tableHeaderRight">
        <el-button style="margin-left: 16px" type="primary" size="mini" @click="addAct">新增抽奖</el-button>
      </template>
      <template slot="tableHeaderRight">
        <el-button style="margin-left: 16px" type="primary" size="mini" @click="addConfig">奖品配置</el-button>
      </template>
    </xt-table-page>
        <!-- 兑换人详情 -->
        <!-- <DrawDetail
      ref="drawDetailRef"
      :drawDialogOptions="drawOptions"
      :isShowFooter="isShowFooter"
    /> -->
    <!-- 导入excel -->
<UploadExcel ref="uploadExcelRef" @on-success="getDatas"/>
  </div>
  <AddActivity :actParams="actParams" @closeForm="isAdd = true" v-else />
</template>




<script>
import common from "../mixins/common"
import XtTablePage from "_c/XtTablePage/index";
import DrawDetail from "./detailDialog.vue";
import AddActivity from "../components/addActivity";
import UploadExcel from "./uploadExcel";
export default {
  components: { XtTablePage,DrawDetail,UploadExcel, AddActivity },
  mixins: [common],
  data() {
    return {
      actParams: {
        type: 1,
        id: "",
      },
      routeData: { name: "activityManage_activity_index" },
    };
  },
  computed: {
  },
  created() { },
  methods: {
    getData(val) {
      if (val) {
        this.pageOpitons = val;
        this.pageOpitons.type = 1;
        this.getDatas();
      }
    },
    // 跳转奖品配置
    addConfig() {
      this.$router.push({ name: "activityManage_activity_prizeList" })
    },
    // 新增活动
    addAct() {
      this.isAdd = false;
      this.actParams = {
        id: "s",
        type: 1,
      };
    },
    // 导入excel
    upLoadExcel() {
      this.isShowFooter = true;


      this.$nextTick(() => {
        this.$refs.uploadExcelRef.openDialog({});
      });
    },
  },
};
</script>
<style lang="scss" scoped>
.roleManage_main {
  padding: 0 14px;
}
</style>
