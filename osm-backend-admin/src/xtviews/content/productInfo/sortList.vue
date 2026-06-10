/**
  排行榜名单
 */
<template>
  <div class="publishRecord_main">
    <el-dialog title="一级分类列表" :visible.sync="sortDialog" width="800px">
      <!-- table表格 -->
      <el-table :data="datas" border style="width: 100%" max-height="500">
        <el-table-column
          align="center"
          prop="sortName"
          label="一级分类名称"
        ></el-table-column>
        <el-table-column align="center" label="状态" width="130">
          <template slot-scope="scope">
            <span style="color:#59C23A;" v-if="scope.row.status == 1">上线</span>
            <span style="color:#F56C6C;" v-if="scope.row.status == 2">下线</span>
          </template>
        </el-table-column>
        <el-table-column align="center" label="操作" width="200">
          <template slot-scope="scope">
            <el-button type="text" size="mini" @click="sendSort(scope.row)">{{
              scope.row.status == 1 ? "下线" : "上线"
            }}</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-dialog>
  </div>
</template>

<script>
import subapi from "@/api/subapi";
export default {
  props: {
    endTime: {
      type: String,
      default: "",
    },
  },
  data() {
    return {
      total: 0,
      datas: [],
      loadingTable: false,
      sortDialog: false, //弹窗
      pageOpitons: {
        currpage: 1,
        pagesize: 100,
      },
    };
  },
  computed: {},
  created() {
    this.getDatas();
  },
  mounted() {},
  watch: {},
  methods: {
    openDialog() {
      this.sortDialog = true;
      this.getDatas();
    },
    //分页获取排行榜列表
    getDatas() {
      subapi._w.contents
        .getPageListProductSort(this.pageOpitons)
        .then((res) => {
          if (res.err === 0) {
            this.datas = res.data.list;
          }
        });
    },
    sendSort(row) {
      this.$confirm(
        `确定${row.status == "1" ? "下线" : "上线"}该分类?`,
        "提示",
        {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
          center: true,
        }
      )
        .then(() => {
          let obj = {
            id: row.id,
            status: row.status == "1" ? "2" : "1",
          };
          this.setOnlineOrOffline(obj);
        })
        .catch(() => {});
    },
    //设置分类上下线
    setOnlineOrOffline(obj) {
      subapi._w.contents.setSortOnlineOrOffline(obj).then((res) => {
        if (res.err === 0) {
          this.$message.success(res.msg);
          this.getDatas();
        } else {
          this.$message.error(res.msg);
        }
      });
    },
  },
  components: {},
};
</script>

<style scoped lang="scss">
</style>
