/**
  兑换记录
 */
<template>
  <div class="publishRecord_main">
    <el-dialog
      title="兑换记录列表"
      :visible.sync="recordDialog"
      width="60%"
      custom-class="recordDialog"
      :close-on-click-modal="false"
      @close="clearForm"
    >
      <el-card shadow="always" :body-style="{ padding: '10px' }">
        <el-row :gutter="20">
          <el-col :span="3">兑换时间</el-col>
          <el-col :span="13">
            <el-date-picker
              style="width: 100%"
              v-model="rangeTime"
              type="daterange"
              size="mini"
              @change="changeTime"
              :default-time="['00:00:00', '23:59:59']"
              value-format="yyyy-MM-dd HH:mm:ss"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
            >
            </el-date-picker>
          </el-col>
          <el-col :span="8" style="text-align: right">
            <el-button type="primary" size="mini" @click="onSearch"
              >查询</el-button
            >
            <el-button size="mini" @click="onReset">重置</el-button>
            <el-button type="primary" size="mini" @click="onExport"
              >导出</el-button
            >
          </el-col>
        </el-row>
      </el-card>
      <!-- table表格 -->
      <el-table
        :data="datas"
        border
        style="width: 100%"
        :max-height="500"
        v-loading="loadingTable"
      >
        <el-table-column
          align="center"
          prop="giftName"
          label="礼品名称"
          minWidth="150"
        ></el-table-column>
        <el-table-column align="center" label="状态" width="120">
          <template slot-scope="scope">
            {{ scope.row.exchangeStatus == 1 ? "待核销" : "核销完毕" }}
          </template>
        </el-table-column>
        <el-table-column
          align="center"
          prop="nickName"
          label="兑换人"
          width="120"
        ></el-table-column>
        <el-table-column
          align="center"
          prop="storeName"
          label="门店名称"
          width="180"
        ></el-table-column>
        <el-table-column
          align="center"
          prop="giftNumber"
          label="数量"
          sortable
          width="100"
        ></el-table-column>
        <el-table-column align="center" label="礼品类别" width="120">
          <template slot-scope="scope">
            {{ scope.row.myGift.giftCategory == 1 ? "实物" : "非实物" }}
          </template>
        </el-table-column>
        <el-table-column align="center" label="兑换时间" width="200">
          <template slot-scope="scope">
            {{ formatDateTime(scope.row.createAt) }}
          </template>
        </el-table-column>
      </el-table>
      <el-row
        class="el-row-page"
        style="width: 100%; text-align: right; margin: 15px 0 0"
      >
        <el-pagination
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
          @prev-click="prevClick"
          @next-click="nextClick"
          :page-sizes="[10, 20, 30]"
          :page-size="pageOpitons.pageSize"
          layout="total, sizes, prev, pager, next, jumper"
          :total="total"
        ></el-pagination>
      </el-row>
    </el-dialog>
  </div>
</template>

<script>
import subapi from "@/api/subapi";
import { formatDateTime } from "@/utils/utils.js";
export default {
  name: "RecordTable",
  props: {},
  data() {
    return {
      total: 0,
      datas: [],
      rangeTime: [],
      loadingTable: false,
      recordDialog: false, //弹窗
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
        type:1
      },
    };
  },
  computed: {},
  created() {},
  mounted() {},
  watch: {},
  methods: {
    openDialog(val) {
      Object.assign(this.pageOpitons, val);
      this.recordDialog = true;
      this.getDatas();
    },
    //分页获取兑换记录列表
    getDatas() {
      this.loadingTable = true;
      subapi._w.giftManage.getExchangeList(this.pageOpitons).then((res) => {
        if (res.err === 0) {
          this.loadingTable = false;
          this.datas = res.data.list;
          this.total = res.data.total;
        }
      });
    },
    onSearch() {
      if (this.rangeTime) {
        this.pageOpitons.startTime = this.rangeTime[0];
        this.pageOpitons.endTime = this.rangeTime[1];
      } else {
        this.pageOpitons.startTime = "";
        this.pageOpitons.endTime = "";
      }
      this.getDatas();
    },
    onReset() {
      this.rangeTime = [];
      this.pageOpitons.startTime = "";
      this.pageOpitons.endTime = "";
      for (let key in this.pageOpitons) {
        if (!this.pageOpitons[key]) delete this.pageOpitons[key];
      }
      this.getDatas();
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
      subapi._w.giftManage.exportExchangeGifts(vars).then((res) => {
        const link = document.createElement("a");
        let blob = new Blob([res], { type: "application/vnd.ms-excel" });
        link.style.display = "none";
        link.href = URL.createObjectURL(blob);
        link.download = `兑换记录.xlsx`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      });
    },
    // 分页
    prevClick(current) {
      this.pageOpitons.currpage = current;
      this.getDatas();
    },
    nextClick(current) {
      this.pageOpitons.currpage = current;
      this.getDatas();
    },
    handleSizeChange(pageSize) {
      this.pageOpitons.pagesize = pageSize;
      this.getDatas();
    },
    handleCurrentChange(current) {
      this.pageOpitons.currpage = current;
      this.getDatas();
    },
    changeTime(val) {
      if (val) {
        this.pageOpitons.startTime = val[0];
        this.pageOpitons.endTime = val[1];
      } else {
        this.pageOpitons.startTime = "";
        this.pageOpitons.endTime = "";
      }
    },
    clearForm() {
      this.pageOpitons.fansId = "";
      this.pageOpitons.fansStoreId = "";
      this.pageOpitons.startTime = "";
      this.pageOpitons.endTime = "";
      this.datas = [];
      this.rangeTime = [];
      for (let key in this.pageOpitons) {
        if (!this.pageOpitons[key]) delete this.pageOpitons[key];
      }
    },
    formatDateTime,
  },
  components: {},
};
</script>

<style scoped lang="scss">
.publishRecord_main {
  // ::v-deep .recordDialog {
  // }
  .el-card {
    margin-bottom: 15px;
  }
}
</style>
