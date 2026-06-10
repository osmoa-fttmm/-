/**
  发稿记录
 */
<template>
  <div class="publishRecord_main">
    <el-dialog title="发稿记录" :visible.sync="publishRecordDialog">
      <!-- table表格 -->
      <el-table
        :data="datas"
        border
        style="width: 100%"
        v-loading="loadingTable"
      >
        <el-table-column
          align="center"
          prop="title"
          label="稿件标题"
        ></el-table-column>
        <el-table-column align="center" label="状态" width="120">
          <template slot-scope="scope">
            <div style="color: #59c23a" v-if="scope.row.manuscriptStatus == 1">
              发布中
            </div>
            <div style="color: #e6a23c" v-if="scope.row.manuscriptStatus == 3">
              未发布
            </div>
          </template>
        </el-table-column>
        <el-table-column align="center" label="发稿时间" width="160">
          <template slot-scope="scope">
            {{ formatDateTime(scope.row.createAt) }}
          </template>
        </el-table-column>
        <el-table-column
          align="center"
          prop="themeList"
          label="稿件分类"
          width="200"
        >
          <template slot-scope="scope">
            {{ themeListFormat(scope.row.themeList) }}
          </template>
        </el-table-column>
      </el-table>
      <el-row class="el-row-page" style="width: 100%; text-align: right; margin: 15px 0 0">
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
  props: {},
  data() {
    return {
      total: 0,
      datas: [],
      loadingTable: false,
      publishRecordDialog: false,
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
    };
  },
  computed: {},
  created() {},
  mounted() {},
  watch: {},
  methods: {
    openDialog(val) {
      this.pageOpitons.userId = val.openid;
      this.getDatas();
    },
    //分页获取官方投稿列表
    getDatas() {
      subapi._w.contents.getOfficialPublish(this.pageOpitons).then((res) => {
        if (res.err === 0) {
          this.datas = res.data.list;
          this.total = res.data.total;
          this.publishRecordDialog = true;
        }
      });
    },
    themeListFormat(val) {
      let str = "";
      for (let item of val) {
        str += `${item.themeName}、`;
      }
      str = str.slice(0, -1); //删除最后的点
      return str;
    },
    // 分页
    prevClick(current) {
      this.pageOpitons.current = current;
      this.getDatas();
    },
    nextClick(current) {
      this.pageOpitons.current = current;
      this.getDatas();
    },
    handleSizeChange(pageSize) {
      this.pageOpitons.pageSize = pageSize;
      this.getDatas();
    },
    handleCurrentChange(current) {
      this.pageOpitons.current = current;
      this.getDatas();
    },
    formatDateTime,
  },
  components: {},
};
</script>

<style scoped lang="scss">
</style>
