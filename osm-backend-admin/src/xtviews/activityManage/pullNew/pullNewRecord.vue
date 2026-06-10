<template>
  <div class="publishRecord_main">
    <el-dialog title="拉新记录" :visible.sync="pullNewDialog" width="800px">
      <xt-table
        :columns="column"
        :total="total"
        :data="datas"
        :maxheight="500"
        :isShowPagination="true"
        @on-change="getData"
      >
      </xt-table>
    </el-dialog>
  </div>
</template>

<script>
import subapi from "@/api/subapi";
import XtTable from "_c/XtTable/index";
import { formatDateTime } from "@/utils/utils.js";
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
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
      pullNewDialog: false, //弹窗
    };
  },
  computed: {
    column() {
      let arr = [
        {
          title: "邀请人昵称",
          key: "inviteNickName",
          minWidth: 200,
          align: "center",
        },
        {
          title: "被邀请人昵称",
          key: "nickName",
          minWidth: 200,
          align: "center",
        },
        {
          title: "时间",
          key: "createAt",
          minWidth: 200,
          align: "center",
          formatter: function (row) {
            return formatDateTime(row.createAt);
          },
        },
      ];
      return arr;
    },
  },
  created() {},
  mounted() {},
  watch: {},
  methods: {
    openDialog(val) {
      this.pullNewDialog = true;
      Object.assign(this.pageOpitons,val)
      this.getDatas();
    },
    getData(val) {
      if (val) {
        this.pageOpitons.currpage = val.currpage;
        this.pageOpitons.pagesize = val.pagesize;
        this.getDatas();
      }
    },
    //分页获取拉新记录
    getDatas() {
      this.$store.commit("user/SET_MINITABLELOADING", true);
      subapi._w.activityManage.getFansList(this.pageOpitons).then((res) => {
        if (res.err === 0) {
          this.$store.commit("user/SET_MINITABLELOADING", false);
          this.total = res.data.total;
          this.datas = res.data.list;
        }
      });
    },
    formatDateTime,
  },
  components: {
    XtTable,
  },
};
</script>