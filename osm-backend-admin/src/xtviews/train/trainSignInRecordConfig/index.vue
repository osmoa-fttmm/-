/**
 * 签到活动配置
 */
<template>
  <div class="userTag_main" v-if="isAdd && isDetail && isEdit && isRecord">
    <div class="title">签到活动管理</div>
    <xt-table-page
      class="xt_table_page"
      :columns="columns"
      :data="datas"
      :total="total"
      tableTitle="签到活动列表"
      :route-data="routeData"
      :buttons-in-row="false"
      :showPageSize="false"
      @on-change="getData"
    >
    <template slot="tableHeaderRight">
        <el-button size="mini" type="primary" icon="el-icon-download" @click="onExport"
          >导出签到记录</el-button
        >
      </template>
    </xt-table-page>
  </div>
  <!-- <AddSignIn :actParams="actParams" @closeForm="isAdd = true" v-else-if="!isAdd" />
  <DetailSignIn :actParams="actParams" @closeForm="isDetail = true"  v-else-if="!isDetail"/>
  <EditSignIn :actParams="actParams" @closeForm="isEdit = true"  v-else-if="!isEdit"/> -->
</template>

<script>
import subapi from "@/api/subapi";
import XtTablePage from "_c/XtTablePage/index";
import { formatDateTime } from "@/utils/utils.js";
// import AddSignIn from "./addSignIn.vue";
// import DetailSignIn from "./detailSignIn.vue";
// import EditSignIn from "./editSignIn.vue";
export default {
  components: { XtTablePage },
  data() {
    return {
      total: 0,
      id: "",
      datas: [],
      loadingUrlShort: false,
      autoReplyList: {},
      isShowFooter: false,
      routeData: { name: "train_trainSignInRecordConfig_index" },
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
      dialogTitle: "",
      loading: false,
      isAdd: true,
      isRecord: true,
      actParams: {
        id: "",
      },
      isDetail: true,
      isEdit: true,
      selectedList: [],
    };
    
  },
  computed: {
    columns() {
      let arr = [
        {
          title: "活动名称",
          key: "title",
          minWidth: 180,
          align: "center",
          searchable: true,

        },
        {
          title: "签到人昵称",
          key: "nickName",
          minWidth: 180,
          align: "center",
          searchable: true,
          formatter: function (row) {
            return `<span>${row.nickName ? row.nickName : "-"}</span>`;
          },
        },
        {
          title: "签到人openid",
          key: "openid",
          minWidth: 180,
          align: "center",
          searchable: true,
          formatter: function (row) {
            return `<span>${row.openid ? row.openid : "-"}</span>`;
          },
        },
        {
          title: "签到人手机号",
          key: "phone",
          minWidth: 180,
          align: "center",
          searchable: true,
          formatter: function (row) {
            return `<span>${row.phone ? row.phone : "-"}</span>`;
          },
        },
        {
          title: "签到时间",
          key: "signInTime",
          minWidth: 180,
          align: "center",
          formatter: function (row) {
            return formatDateTime(row.signInTime);
          },
        },
       
      ];
      return arr;
    },
  },
  created() {
    // this.getListTemplate();
  },
  methods: {
    //分页获取规格列表
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);
      subapi._w.trainManage.getActivitySignInRecordPageList(this.pageOpitons).then((res) => {
        if (res.err === 0) {
          this.$store.commit("user/SET_TABLELOADING", false);
          this.datas = res.data.list;
          this.datas.forEach((ele) => {
            ele.title = ele.trainActivitySignIn.title;
            ele.nickName = ele.fans.nickName;
          });
          this.total = res.data.total;
        }
      });
    },
    getData(val) {
      if (val) {
        this.pageOpitons = val;
        this.getDatas();
      }
    },
    selectChange(val) {
      let arr = [];
      if (val.length > 0) {
        val.forEach((ele) => {
  
          arr.push(ele.id);
        });
      }
      this.selectedList = arr;
      console.log(this.selectedList);
    },
    //删除签到活动
    delQuestions(id) {
      this.$confirm("是否删除该签到活动, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          subapi._w.trainManage.delActivitySignIn({ id }).then((res) => {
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

    //新增签到活动
    AddSignIn() {
      this.isAdd = false;
      this.actParams = {
        id: "s",
      };
    },
    EditSignIn(id) {
      this.isEdit = false;
      this.actParams = {
        id: id,
      };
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
      subapi._w.trainManage.exportTrainActivitySignInRecord(vars).then((res) => {
        const link = document.createElement("a");
        let blob = new Blob([res], { type: "application/vnd.ms-excel" });
        link.style.display = "none";
        link.href = URL.createObjectURL(blob);
        link.download = `签到活动清单.xlsx`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      });
    },
    closeForm(ref) {
      this.$refs[ref].resetFields();
    },
    formatDateTime,
  },
};
</script>
<style lang="scss" scoped>
.userTag_main {
  padding: 0 14px;
}
</style>
