/**
 * 开单助手门店清单配置
 */
<template>
  <div class="userTag_main" v-if="isAdd && isDetail && isEdit ">
    <div class="title">门店清单管理</div>
    <xt-table-page
      class="xt_table_page"
      :columns="columns"
      :data="datas"
      :total="total"
      tableTitle="门店配置列表"
      :route-data="routeData"
      :buttons-in-row="false"
      :showPageSize="false"
      @on-change="getData"
    >
      <template slot="tableHeaderRight">
        <el-button size="mini" type="primary" icon="el-icon-circle-plus" @click="AddNotices"
          >新增门店配置</el-button
        >
      </template>
    </xt-table-page>
  </div>
  <AddStoreOptionsConfig :actParams="actParams" @closeForm="isAdd = true" v-else-if="!isAdd" />
  <EditStoreOptionsConfig :actParams="actParams" @closeForm="isEdit = true"  v-else-if="!isEdit"/>
</template>

<script>
import subapi from "@/api/subapi";
import XtTablePage from "_c/XtTablePage/index";
import { formatDateTime } from "@/utils/utils.js";
import AddStoreOptionsConfig from "./addStoreOptionsConfig.vue";
import EditStoreOptionsConfig from "./editStoreOptionsConfig.vue";
export default {
  components: { XtTablePage,AddStoreOptionsConfig,EditStoreOptionsConfig },
  data() {
    return {
      total: 0,
      id: "",
      datas: [],
      
      loadingUrlShort: false,
      autoReplyList: {},
      isShowFooter: false,
      routeData: { name: "diyCRM_diyCRMStoreOptionsConfig_index" },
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
    };
    
  },
  computed: {
    columns() {
      let arr = [
      {
          title: "门店名称",
          key: "storeName",
          minWidth: 180,
          align: "center",
          searchable: true,

          formatter: function (row) {
            return `<span>${row.storeName ? row.storeName : "-"}</span>`;
          },
        },
        {
          title: "类型",
          key: "type",
          width: 220,
          align: "center",
          searchable: true,
          selectlist:[
            {name:'主页开单助手门店',value:'1'},
            {name:'课程开单助手门店',value:'2'}
          ],
          formatter: function (row) {
            return `<span>
              ${
                row.type == '1' ? "新用户注册短信提醒" : 
                row.type == '2' ? "新用户注册公众号提醒（公众号：欧诗漫美如珍珠）" : 
                row.type == '3' ? "用户积分变动短信提醒" : 
                row.type == '4' ? "用户积分变动公众号提醒（公众号：欧诗漫美如珍珠）" : 
                row.type == '5' ? "消费者积分功能（实收1:1）" : 
                row.type == '6' ? "积分商城" : 
                row.type == '7' ? "积分商城自配置" : 
                row.type == '8' ? "门店商品自配置" :
                "-"}</span>`;
          },
        },
        {
          title: "是否启用",
          key: "value",
          width: 120,
          align: "center",
          formatter: function (row) {
            return `<span class="el-tag el-tag--medium ${row.value == '1' ? "el-tag--success" : "el-tag--info"}">${row.value == '1' ? "开启" : "关闭"}</span>`;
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
          fixed:"right",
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
                    this.editNotice(params.row.id);
            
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
      subapi._w.diyCRMManage.getStoreConfigPageList(this.pageOpitons).then((res) => {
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
        this.getDatas();
      }
    },
    //删除开单助手门店
    delQuestions(id) {
      this.$confirm("是否删除该开单助手门店, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          subapi._w.diyCRMManage.delStoreConfig({ id }).then((res) => {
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
    //新增开单助手门店
    AddNotices() {
      this.isAdd = false;
      this.actParams = {
        id: "s",
      };
    },
    editNotice(id) {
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
