/**
  稿件监测报表
 */
<template>
  <div class="todoList_main">
    <div class="title">稿件监测报表</div>
    <xt-table-page
      class="xt_table_page"
      :columns="columns"
      :data="datas"
      :total="total"
      tableTitle="稿件监测报表"
      :route-data="routeData"
      :buttons-in-row="false"
      :showPageSize="false"
      @on-change="getData"
    >
    </xt-table-page>
    <!-- 手机型号 -->
    <el-dialog title="手机型号" :visible.sync="phoneDialog" width="800px">
      <xt-table :columns="phoneColumn" :data="phoneData" :maxheight="500">
      </xt-table>
    </el-dialog>
    <!-- 地域分布 -->
    <el-dialog title="地域分布" :visible.sync="areaDialog" width="800px">
      <xt-table :columns="areaColumn" :data="areaData" :maxheight="500">
      </xt-table>
    </el-dialog>
  </div>
</template>

<script>
import subapi from "@/api/subapi";
import XtTable from "_c/XtTable/index";
import XtTablePage from "_c/XtTablePage/index";
import { formatDateTime } from "@/utils/utils.js";
export default {
  components: { XtTable, XtTablePage },
  data() {
    return {
      total: 0,
      id: "",
      datas: [],
      phoneData: [],
      areaData: [],
      routeData: { name: "monitorReport_manuscriptMonitor_index" },
      phoneDialog: false,
      areaDialog: false,
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
    };
  },
  computed: {
    columns() {
      let arr = [
        {
          title: "稿件标题",
          key: "title",
          minWidth: 200,
          align: "center",
          showOverflowTooltip: true,
        },
        {
          title: "发布时间",
          key: "createAt",
          width: 160,
          sortable: true,
          align: "center",
          formatter: function (row) {
            return formatDateTime(row.createAt);
          },
        },
        {
          title: "门店名称",
          key: "storeName",
          align: "center",
          width: 150,
          searchable: true,
          formatter: function (row) {
            return row.storeName ? row.storeName : "暂无";
          },
        },
        {
          title: "阅读量",
          key: "clickCount",
          align: "center",
          width: 90,
          sortable: true,
        },
        {
          title: "点赞量",
          key: "praise",
          align: "center",
          width: 90,
          sortable: true,
        },
        {
          title: "留言数",
          key: "comment",
          align: "center",
          width: 90,
          sortable: true,
        },
        {
          title: "阅读人数",
          key: "readCount",
          align: "center",
          width: 110,
          sortable: true,
        },
        {
          title: "浏览时长(秒)",
          key: "durationCount",
          align: "center",
          width: 130,
          sortable: true,
          formatter: function (row) {
            return row.durationCount ? row.durationCount : "0";
          },
        },
        {
          title: "点击率",
          key: "shallowUserProportion",
          align: "center",
          width: 100,
          sortable: true,
          formatter: function (row) {
            return row.shallowUserProportion
              ? row.shallowUserProportion + "%"
              : "0";
          },
        },
        {
          title: "转发率",
          key: "forwardProportion",
          align: "center",
          width: 100,
          sortable: true,
          formatter: function (row) {
            return row.forwardProportion ? row.forwardProportion + "%" : "0";
          },
        },
        {
          title: "男性数量",
          key: "maleCount",
          align: "center",
          width: 110,
          sortable: true,
        },
        {
          title: "男性数量占比",
          key: "maleProportion",
          align: "center",
          width: 130,
          sortable: true,
          formatter: function (row) {
            return row.maleProportion ? row.maleProportion + "%" : "0";
          },
        },
        {
          title: "女性数量",
          key: "femaleCount",
          align: "center",
          width: 110,
          sortable: true,
        },
        {
          title: "女性数量占比",
          key: "femaleProportion",
          align: "center",
          width: 130,
          sortable: true,
          formatter: function (row) {
            return row.femaleProportion ? row.femaleProportion + "%" : "0";
          },
        },
        {
          title: "17岁以下",
          key: "age1",
          align: "center",
          width: 110,
          sortable: true,
        },
        {
          title: "17岁以下占比",
          key: "ageProportion1",
          align: "center",
          width: 140,
          sortable: true,
          formatter: function (row) {
            return row.ageProportion1 ? row.ageProportion1 + "%" : "0";
          },
        },
        {
          title: "18-24岁",
          key: "age2",
          align: "center",
          width: 130,
          sortable: true,
        },
        {
          title: "18-24岁以下占比",
          key: "ageProportion2",
          align: "center",
          width: 160,
          sortable: true,
          formatter: function (row) {
            return row.ageProportion2 ? row.ageProportion2 + "%" : "0";
          },
        },
        {
          title: "25-29岁",
          key: "age3",
          align: "center",
          width: 130,
          sortable: true,
        },
        {
          title: "25-29岁以下占比",
          key: "ageProportion3",
          align: "center",
          width: 160,
          sortable: true,
          formatter: function (row) {
            return row.ageProportion3 ? row.ageProportion3 + "%" : "0";
          },
        },
        {
          title: "30-39岁",
          key: "age4",
          align: "center",
          width: 130,
          sortable: true,
        },
        {
          title: "30-39岁以下占比",
          key: "ageProportion4",
          align: "center",
          width: 160,
          sortable: true,
          formatter: function (row) {
            return row.ageProportion4 ? row.ageProportion4 + "%" : "0";
          },
        },
        {
          title: "40-49岁",
          key: "age5",
          align: "center",
          width: 130,
          sortable: true,
        },
        {
          title: "40-49岁以下占比",
          key: "ageProportion5",
          align: "center",
          width: 160,
          sortable: true,
          formatter: function (row) {
            return row.ageProportion5 ? row.ageProportion5 + "%" : "0";
          },
        },
        {
          title: "50岁以上",
          key: "age6",
          align: "center",
          width: 130,
          sortable: true,
        },
        {
          title: "50岁以上占比",
          key: "ageProportion6",
          align: "center",
          width: 140,
          sortable: true,
          formatter: function (row) {
            return row.ageProportion6 ? row.ageProportion6 + "%" : "0";
          },
        },
        {
          title: "手机型号",
          key: "handleBtn",
          width: 100,
          align: "center",
          render: (h, params) => {
            let btns = [
              h(
                "el-button",
                {
                  props: { size: "small", type: "text" },
                  on: {
                    click: () => {
                      let rs = params.row.phoneModelDtoList;
                      if (rs && rs.length > 0) {
                        this.phoneData = rs;
                        this.phoneDialog = true;
                      } else {
                        this.$message.warning("暂无此项数据!");
                      }
                    },
                  },
                },
                "详情"
              ),
            ];
            return h("div", btns);
          },
        },
        {
          title: "地域分布",
          key: "handleBtn",
          width: 100,
          align: "center",
          render: (h, params) => {
            let btns = [
              h(
                "el-button",
                {
                  props: { size: "small", type: "text" },
                  on: {
                    click: () => {
                      let rs = params.row.regionDtoList;
                      if (rs && rs.length > 0) {
                        this.areaData = rs;
                        this.areaDialog = true;
                      } else {
                        this.$message.warning("暂无此项数据!");
                      }
                    },
                  },
                },
                "详情"
              ),
            ];
            return h("div", btns);
          },
        },
      ];
      return arr;
    },
    phoneColumn() {
      let arr = [
        {
          title: "手机型号",
          key: "model",
          minWidth: 200,
          align: "center",
        },
        {
          title: "型号数量",
          key: "modelCount",
          width: 150,
          align: "center",
        },
        {
          title: "型号占比",
          key: "modelProportion",
          width: 150,
          align: "center",
          formatter: function (row) {
            return row.modelProportion ? row.modelProportion + "%" : "0";
          },
        },
      ];
      return arr;
    },
    areaColumn() {
      let arr = [
        {
          title: "城市",
          key: "city",
          minWidth: 200,
          align: "center",
        },
        {
          title: "数量",
          key: "regionCount",
          width: 150,
          align: "center",
        },
        {
          title: "占比",
          key: "regionProportion",
          width: 150,
          align: "center",
          formatter: function (row) {
            return row.regionProportion ? row.regionProportion + "%" : "0";
          },
        },
      ];
      return arr;
    },
  },
  created() {
    let id = this.$route.params.id;
    if (id) {
      this.pageOpitons.id = id;
    }
  },
  methods: {
    //分页获取稿件监测报表
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);
      subapi._w.monitorManage
        .selectRecordMonitorPageList(this.pageOpitons)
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
        Object.assign(this.pageOpitons, val);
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
