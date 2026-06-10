/**
 * 分析配置
 */
<template>
  <div class="userTag_main" v-if="isAdd && isDetail && isEdit && isAdd2 && isEdit2 && isDetail2">
    <div class="title">分析管理</div>
    <xt-table-page
      class="xt_table_page"
      :columns="columns"
      :data="datas"
      :total="total"
      tableTitle="分析列表"
      :route-data="routeData"
      :buttons-in-row="false"
      :showPageSize="false"
      @on-change="getData"
    >
      <template slot="tableHeaderRight">
        <el-button size="mini" type="primary" icon="el-icon-circle-plus" @click="AddAnalyses2"
          >新增分析类型</el-button
        >
        <el-button size="mini" type="primary" icon="el-icon-circle-plus" @click="AddAnalyses"
          >新增分析解答</el-button
        >
      </template>
    </xt-table-page>
  </div>
  <AddAnalyse :actParams="actParams" @closeForm="isAdd = true" v-else-if="!isAdd" />
  <AddAnalyseTop :actParams="actParams" @closeForm="isAdd2 = true" v-else-if="!isAdd2" />
  <DetailAnalyse :actParams="actParams" @closeForm="isDetail = true"  v-else-if="!isDetail"/>
  <DetailAnalyseTop :actParams="actParams" @closeForm="isDetail2 = true"  v-else-if="!isDetail2"/>
  <EditAnalyse :actParams="actParams" @closeForm="isEdit = true"  v-else-if="!isEdit"/>
  <EditAnalyseTop :actParams="actParams" @closeForm="isEdit2 = true"  v-else-if="!isEdit2"/>
</template>

<script>
import subapi from "@/api/subapi";
import XtTablePage from "_c/XtTablePage/index";
import { formatDateTime } from "@/utils/utils.js";
import AddAnalyse from "./addAnalyse.vue";
import AddAnalyseTop from "./addAnalyseTop.vue";
import DetailAnalyse from "./detailAnalyse.vue";
import DetailAnalyseTop from "./detailAnalyseTop.vue";
import EditAnalyse from "./editAnalyse.vue";
import EditAnalyseTop from "./editAnalyseTop.vue";
export default {
  components: { XtTablePage,AddAnalyse,DetailAnalyse,EditAnalyse,AddAnalyseTop,EditAnalyseTop,DetailAnalyseTop },
  data() {
    return {
      total: 0,
      id: "",
      datas: [],
      loadingUrlShort: false,
      autoReplyList: {},
      isShowFooter: false,
      routeData: { name: "skinTest_skinTestAnalyseConfig_index" },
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
      isAdd2: true,
      isDetail2: true,
      isEdit2: true,
      selectedList: [],
    };
    
  },
  computed: {
    columns() {
      let arr = [
        {
          title: "分析标题",
          key: "titleName",
          minWidth: 180,
          align: "center",
          link: true,
          searchable: true,
          eventHandler: (e) => {
            console.log(e);
            if(e.type == '1'){
              this.isDetail2 = false;
              this.actParams = {
                id: e.id,
              };
            }else{
            this.isDetail = false;
            this.actParams = {
              id: e.id,
            };
          }
            
          },
        },
        {
          title: "分析类型",
          key: "topTitleName",
          minWidth: 180,
          align: "center",
          searchable: true,
          formatter: function (row) {
            return `<span>${row.topTitleName ? row.topTitleName : "-"}</span>`;
          },
        },
        {
          title: "排序",
          key: "sort",
          minWidth: 180,
          align: "center",
          searchable: true,
          formatter: function (row) {
            return `<span>${row.sort ? row.sort : "0"}</span>`;
          },
        },
        {
          title: "类型",
          key: "type",
          width: 120,
          align: "center",
          searchable: true,
          selectlist:[
            {name:'分析类型',value:'1'},
            {name:'分析解答',value:'2'}
          ],
          formatter: function (row) {
            return `<span class="el-tag el-tag--medium ${row.type == '1' ? "el-tag--success" : "el-tag--infp"}">${row.type == '1' ? "分析类型" : "分析解答"}</span>`;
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
                    if(params.row.type == '1'){
                    this.editAnalyseTop(params.row.id);

                    }else{
                      this.editAnalyse(params.row.id);

                    }
            
                  },
                },
              },
              "编辑"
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
                    this.delQuestions(params.row.id);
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
      subapi._w.skinTestManage.getAnalysePageList(this.pageOpitons).then((res) => {
        if (res.err === 0) {
          this.$store.commit("user/SET_TABLELOADING", false);
          this.datas = res.data.list;
          this.total = res.data.total;
        }
      });
    },
    getData(val) {
      if (val) {
        this.pageOpitons = val;
        // this.pageOpitons.type = '1'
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
    //删除分析
    delQuestions(id) {
      this.$confirm("是否删除该分析, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          subapi._w.skinTestManage.delAnalyse({ id }).then((res) => {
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

    //新增分析
    AddAnalyses() {
      this.isAdd = false;
      this.actParams = {
        id: "s",
      };
    },
    AddAnalyses2() {
      this.isAdd2 = false;
      this.actParams = {
        id: "s",
      };
    },
    editAnalyse(id) {
      this.isEdit = false;
      this.actParams = {
        id: id,
      };
    },
    editAnalyseTop(id) {
      this.isEdit2 = false;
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
