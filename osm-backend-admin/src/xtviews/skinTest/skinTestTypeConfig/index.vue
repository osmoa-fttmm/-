/**
 * 档案记录
 */
<template>
  <div class="userTag_main" v-if="isAdd && isDetail && isEdit ">
    <div class="title">分类管理</div>
    <xt-table-page
      class="xt_table_page"
      :columns="columns"
      :data="datas"
      :total="total"
      :tableTitle="tableTitle"
      :route-data="routeData"
      :buttons-in-row="false"
      :showPageSize="false"
      @on-change="getData"
    >
      <template slot="tableHeaderRight">
        <el-button size="mini" type="primary" icon="el-icon-circle-plus" @click="AddTypeConfigs"
          >新增分类</el-button
        >
      </template>
    </xt-table-page>
  </div>
  <AddTypeConfig :actParams="actParams" @closeForm="isAdd = true" v-else-if="!isAdd" />
  <DetailTypeConfig :actParams="actParams" @closeForm="isDetail = true"  v-else-if="!isDetail"/>
  <EditTypeConfig :actParams="actParams" @closeForm="isEdit = true"  v-else-if="!isEdit"/>
</template>

<script>
import subapi from "@/api/subapi";
import XtTablePage from "_c/XtTablePage/index";
import { formatDateTime } from "@/utils/utils.js";
import AddTypeConfig from "./addTypeConfig.vue";
import DetailTypeConfig from "./detailTypeConfig.vue";
import EditTypeConfig from "./editTypeConfig.vue";
export default {
  components: { XtTablePage,AddTypeConfig,DetailTypeConfig,EditTypeConfig },
  data() {
    return {
      total: 0,
      id: "",
      datas: [],
      loadingUrlShort: false,
      autoReplyList: {},
      isShowFooter: false,
      routeData: { name: "skinTest_skinTestTypeConfig_index" },
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
      dialogTitle: "",
      loading: false,
      isAdd: true,
      actParams: {
        id: "",
      },

      isDetail: true,
      isEdit: true,
      selectedList: [],
      tableTitle: "分类列表",
    };
    
  },
  computed: {
    columns() {
      let arr = [
        { title: "", key: "selection", align: "center" },
        {
          title: "分类名称",
          key: "name",
          minWidth: 180,
          align: "center",
          link: true,
          searchable: true,
          eventHandler: (e) => {
            this.isDetail = false;
            this.actParams = {
              id: e.id,
            };
            
          },
        },
        {
          title: "分类题目数量",
          key: "count",
          minWidth: 180,
          align: "center",
          formatter: function (row) {
            return `<span>${row.count ? row.count : "0"}</span>`;
          },
        },
        {
          title: "分类分值",
          key: "score",
          minWidth: 180,
          align: "center",
          formatter: function (row) {
            return `<span>${row.score ? row.score : "0"}</span>`;
          },
        },
        {
          title: "创建时间",
          key: "createAt",
          minWidth: 180,
          align: "center",
          formatter: function (row) {
            return formatDateTime(row.createAt);
          },
        },
        {
          title: "备注",
          key: "remark",
          minWidth: 180,
          align: "center",
          formatter: function (row) {
            return `<span>${row.remark ? row.remark : "-"}</span>`;
          },
        },
        {
          title: "操作",
          key: "handleBtn",
          minWidth: 300,
          align: "center",
          render: (h, params) => {
            let btns = [];
            let btn2 = h(
              "el-button",
              {
                props: {
                  size: "mini",
                  type: "primary",
                  icon: "el-icon-edit",
                  plain: true,
                  round: true,
                },
                on: {
                  click: () => {
                    this.editTypeConfig(params.row.id);
            
                  },
                },
              },
              "编辑分类"
            );
            let btn3 = h(
              "el-button",
              {
                props: {
                  size: "mini",
                  type: "danger",
                  icon: "el-icon-delete",
                  plain: true,
                  round: true,
                },
                on: {
                  click: () => {
                    this.delType(params.row.id);
                  },
                },
              },
              "删除"
            );
            btns = [ btn2,btn3];
            return h("div", btns);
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
      subapi._w.skinTestManage.getTypePageList(this.pageOpitons).then((res) => {
        if (res.err === 0) {
          this.$store.commit("user/SET_TABLELOADING", false);
          this.datas = res.data.list;
          // 编辑计算每一个分类中的skinTestQuestions数组的长度及总分值
          let totalScore = 0;
          this.datas.forEach((ele) => {
            if(ele.skinTestQuestions == null){
              ele.skinTestQuestions = [];
            }
            ele.skinTestQuestionsLength = ele.skinTestQuestions.length;
            totalScore = totalScore + parseInt(ele.score);
          });
          this.total = res.data.total;
          // tableTitle 分类列表（当前总分值：）
          this.tableTitle = `分类列表（当前总分值：${totalScore}）`;
          console.log(this.tableTitle);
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
    //删除分类
    delType(id) {
      this.$confirm("是否删除该分类, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          subapi._w.skinTestManage.delSkinTestType({ id }).then((res) => {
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
    batchDel() {
      if (this.selectedList.length > 0) {
        let obj = {
          idList: this.selectedList,
        };
        this.$confirm("确定删除选中的分类?", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        }).then(() => {
          subapi._w.trainManage.deleteBatchTypeConfig(obj).then((res) => {
            if (res.err === 0) {
              this.getDatas();
              this.$message.success(res.msg);
            } else {
              this.$message.error(res.msg);
            }
          });
        });
      } else {
        this.$message({
          message: "请至少选择一个需要删除的分类",
          type: "warning",
        });
      }
    },

    //新增分类
    AddTypeConfigs() {
      this.isAdd = false;
      this.actParams = {
        id: "s",
      };
    },
    editTypeConfig(id) {
      this.isEdit = false;
      this.actParams = {
        id: id,
      };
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
