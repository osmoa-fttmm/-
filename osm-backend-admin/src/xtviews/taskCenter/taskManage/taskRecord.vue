<template>
  <div class="roleManage_main">
    <div class="title">任务记录列表</div>
    <el-card class="cardbox cardbox2">
      <xt-table
        ref="tableRef"
        :columns="column"
        :total="total"
        :data="datas"
        :isShowPagination="true"
        @on-change="getData"
      >
      </xt-table>
      <!-- 查看地址 -->
      <ViewAddress ref="viewAddressRef" />
      <!-- 核销 -->
      <WriteOff ref="writeOffRef" @on-success="getDatas"/>
    </el-card>
  </div>
</template>

<script>
import subapi from "@/api/subapi";
import XtTable from "_c/XtTable/index";
import ViewAddress from "@/xtviews/activityManage/components/viewAddress.vue";
import WriteOff from "@/xtviews/components/writeOff/index.vue"
import { TaskType } from "@/utils/formatterConfig";
import { formatDateTime } from "@/utils/utils.js";


export default {
  components: { XtTable, ViewAddress,WriteOff },
  data() {
    return {
      total: 0,
      datas: [],
      routeData: { name: "taskCenter_taskManage_taskRecord" },
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
        taskId: "",
      },
      isShowFooter: false,
    };
  },
  computed: {
    column() {
      let arr = [
        {
          title: "昵称",
          key: "nickName",
          align: "center",
          minWidth: 180,
        },
        {
          title: "手机号",
          key: "phone",
          align: "center",
          minWidth: 180,
        },
        {
          title: "所属门店",
          key: "storeName",
          align: "center",
          minWidth: 180,
        },
        {
          title: "任务类型",
          key: "taskType",
          width: 140,
          align: "center",
          formatter: function (row) {
            return TaskType[row.taskType];
          },
        },
        {
          title: "任务完成情况",
          key: "isTaskComplete",
          width: 140,
          align: "center",
          formatter: function (row) {
            return row.isTaskComplete == 1 ? "未完成" : "已完成";
          },
        },
        {
          title: "是否已核销",
          key: "isWriteOff",
          width: 140,
          align: "center",
          formatter: function (row) {
            if(row.isWriteOff==1){
              return "否"
            }else if(row.isWriteOff==2){
              return "是"
            }else{
              return "暂无"
            }
          },
        },
        {
          title: "核销时间",
          key: "writeOffTime",
          width: 160,
          sortable: true,
          align: "center",
          formatter: function (row) {
            return row.writeOffTime?formatDateTime(row.writeOffTime):'暂无';
          },
        },
        {
          title: "操作",
          key: "handleBtn",
          width: 120,
          align: "center",
          render: (h, params) => {
            let btns = [];
            let btn2 = h(
              "el-button",
              {
                props: {
                  size: "mini",
                  type: "text",
                  disabled: params.row.awardedRecord.status == 2 || params.row.awardedRecord.giftType != 1,
                },
                on: {
                  click: () => {
                    this.$refs.writeOffRef.openDialog({ id: params.row.awardedRecord.id });
                  },
                },
              },
              "核销"
            );
            let btn3 = h(
              "el-button",
              {
                // style: {
                //   display:
                //     params.row.isFillInAddress == 1 ? "inline-block" : "none",
                // },
                props: {
                  size: "mini",
                  type: "text",
                  disabled:params.row.isFillInAddress == 1?false:true
                },
                on: {
                  click: () => {
                    if (params.row.receivingMessage) {
                      this.$refs.viewAddressRef.openDialog(
                        params.row.receivingMessage
                      );
                    } else {
                      this.$message.warning("暂无地址信息!");
                    }
                  },
                },
              },
              "查看地址"
            );
            btns = [btn2,btn3];
            return h("div", btns);
          },
        },
      ];
      return arr;
    },
  },
  created() {
    this.init();
  },
  methods: {
    init() {
      this.pageOpitons.taskId = this.$route.params.id;
      if (this.pageOpitons.taskId !== "s") {
        this.getDatas();
      }
    },
    //分页获取奖品列表
    getDatas() {
      this.$store.commit("user/SET_MINITABLELOADING", true);
      subapi._w.taskManage.getTaskFansList(this.pageOpitons).then((res) => {
        if (res.err === 0) {
          this.$store.commit("user/SET_MINITABLELOADING", false);
          this.datas = res.data.list;
          this.total = res.data.total;
        }
      });
    },
    getData(val) {
      if (val) {
        Object.assign(this.pageOpitons, val);
        this.getDatas();
      }
    },
    changeType() {
      this.pageOpitons.currpage = 1;
      this.pageOpitons.pagesize = 10;
      this.$refs.tableRef.resetPage();
      this.getDatas();
    },
  },
};
</script>
<style lang="scss" scoped>
.roleManage_main {
  padding: 0 14px;
}
</style>
