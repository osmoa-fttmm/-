/**
  门店导购
 */
<template>
  <div class="publishRecord_main">
    <el-dialog title="门店导购" :visible.sync="guideDialog" width="800px">
      <xt-table
        :columns="column"
        :total="total"
        :data="datas"
        :isShowPagination="false"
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
        pagesize: 20,
      },
      guideDialog: false, //弹窗
    };
  },
  computed: {
    column() {
      let arr = [
        {
          title: "姓名",
          key: "name",
          width: 120,
          align: "center",
        },
        {
          title: "状态",
          key: "status",
          width: 120,
          align: "center",
          formatter: function (row) {
            return row.status == 0 ? "关闭" : "正常";
          },
          textColor: function (row) {
            if (row.status == 1) {
              return "#59C23A";
            } else if (row.status == 0) {
              return "#F56C6C";
            }
          },
        },
        {
          title: "门店名称",
          key: "storeName",
          minWidth: 100,
          align: "center",
        },
        {
          title: "门店ID",
          key: "shopId",
          width: 120,
          align: "center",
        },
        {
          title: "联系电话",
          key: "telephone",
          width: 140,
          align: "center",
        },
        {
          title: "操作",
          key: "handleBtn",
          width: 100,
          align: "center",
          render: (h, params) => {
            let btns = [];
            let btn1 = h(
              "el-button",
              {
                props: {
                  size: "mini",
                  type: "text",
                  disabled: params.row.type == 1 || params.row.status == 0,
                },
                on: {
                  click: () => {
                    if (params.row.type == 1 || params.row.status == 0) return;
                    this.delClerk(params.row.id);
                  },
                },
              },
              "解绑"
            );
            btns = [btn1];
            return h("div", btns);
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
      this.guideDialog = true;
      Object.assign(this.pageOpitons,val)
      this.getDatas();
    },
    //分页获取导购列表
    getDatas() {
      this.$store.commit("user/SET_MINITABLELOADING", true);
      subapi._w.storeManage.getClerkPageList(this.pageOpitons).then((res) => {
        if (res.err === 0) {
          this.$store.commit("user/SET_MINITABLELOADING", false);
          this.datas = res.data.list;
          this.total = res.data.total;
        }
      });
    },
    // 解绑虚拟导购
    delClerk(id) {
      this.$confirm("确定解绑该虚拟导购?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          subapi._w.storeManage.delClerk({ id }).then((res) => {
            if (res.err === 0) {
              this.$message.success(res.msg);
              this.getDatas();
            } else {
              this.$message.error(res.msg);
            }
          });
        })
        .catch(() => {});
    },
    formatDateTime,
  },
  components: {
    XtTable,
  },
};
</script>