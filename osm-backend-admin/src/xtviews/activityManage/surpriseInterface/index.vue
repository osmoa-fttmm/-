/**
  惊喜活动界面配置管理
 */
<template>
  <div class="todoList_main">
    <div class="title">惊喜活动界面配置</div>
    <xt-table-page
      class="xt_table_page"
      :columns="columns"
      :data="datas"
      :total="total"
      tableTitle="惊喜活动界面配置列表"
      :route-data="routeData"
      :buttons-in-row="false"
      :showPageSize="false"
      @on-change="getData"
    >
      <!-- <template slot="tableHeaderRight">
        <el-button size="mini" type="primary" @click="addSurprise"
          >新增配置</el-button
        >
      </template> -->
    </xt-table-page>
    <!-- 新增/编辑 -->
    <AddSurprise
      ref="addSurpriseRef"
      :isShowFooter="isShowFooter"
      :title="title"
      @on-success="getDatas"
    />
  </div>
</template>

<script>
import subapi from "@/api/subapi";
import XtTablePage from "_c/XtTablePage/index";
import { SurpriseType } from "@/utils/formatterConfig";
import AddSurprise from "./addConfig.vue";
export default {
  components: { XtTablePage, AddSurprise },
  data() {
    return {
      total: 0,
      id: "",
      datas: [],
      routeData: { name: "activityManage_surpriseInterface_index" },
      contributeDetailDialog: false, //投稿详情弹窗
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
      title: "",
      isShowFooter: false,
    };
  },
  computed: {
    columns() {
      let arr = [
        {
          title: "标题",
          key: "title",
          minWidth: 250,
          align: "center",
          searchable: false,
          link: true,
          eventHandler: (e) => {
            this.isShowFooter = true;
            this.title = "详情";
            this.$refs.addSurpriseRef.openDialog(e);
          },
        },
        {
          title: "惊喜配置类型",
          key: "type",
          width: 180,
          align: "center",
          searchable: false,
          formatter: function (row) {
            return SurpriseType[row.type];
          },
        },
        {
          title: "日常图标是否显示",
          key: "isShow",
          width: 180,
          align: "center",
          searchable: false,
          formatter: function (row) {
            return row.isShow == 1 ? "显示" : "不显示";
          },
        },
        {
          title: "封面图",
          key: "coverImage",
          width: 160,
          align: "center",
          formatter: function (row) {
            return row.coverImage
              ? `<img width='100%' src="${row.coverImage}" />`
              : "暂无";
          },
        },
        {
          title: "操作",
          key: "handleBtn",
          width: 160,
          align: "center",
          render: (h, params) => {
            let btns = [];
            let btn1 = h(
              "el-button",
              {
                props: {
                  size: "mini",
                  type: "text",
                },
                on: {
                  click: () => {
                    this.title = "编辑";
                    this.isShowFooter = false;
                    this.$refs.addSurpriseRef.openDialog(params.row);
                  },
                },
              },
              "编辑"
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
  methods: {
    //分页获取惊喜配置列表
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);
      subapi._w.activityManage
        .getSurprisePageList(this.pageOpitons)
        .then((res) => {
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
  },
};
</script>
<style lang="scss" scoped>
.todoList_main {
  padding: 0 14px;
}
</style>
