/**
  开屏广告管理
 */
<template>
  <div class="todoList_main">
    <div class="title">开屏广告</div>
    <xt-table-page
      class="xt_table_page"
      :columns="columns"
      :data="datas"
      :total="total"
      tableTitle="广告列表"
      tableTitleTips="*最多有一条开屏广告"
      :route-data="routeData"
      :buttons-in-row="false"
      :showPageSize="false"
      @on-change="getData"
    >
      <template slot="tableHeaderRight">
        <el-button size="mini" type="primary" @click="addAdvert"
          >新增开屏广告</el-button
        >
      </template>
    </xt-table-page>
  </div>
</template>

<script>
import subapi from "@/api/subapi";
import XtTablePage from "_c/XtTablePage/index";
import { formatDateTime, openPage } from "@/utils/utils.js";
export default {
  components: { XtTablePage },
  data() {
    return {
      total: 0,
      id: "",
      datas: [],
      routeData: { name: "bannerManage_advertising_index" },
      contributeDetailDialog: false, //投稿详情弹窗
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
      dialogTitle: "",
      isShowFooter: false,
    };
  },
  computed: {
    columns() {
      let arr = [
        {
          title: "广告标题",
          key: "name",
          minWidth: 220,
          align: "center",
          searchable: false,
          link: false,
        },
        {
          title: "千人千面模板ID",
          key: "templateId",
          minWidth: 180,
          align: "center",
        },
        {
          title: "千人千面模板名称",
          key: "templateName",
          minWidth: 150,
          align: "center",
        },
        {
          title: "发布状态",
          key: "releaseStatus",
          align: "center",
          width: 160,
          textColor: function (row) {
            // 上线
            if (row.releaseStatus == 1) {
              return "#59C23A";
            } else if (row.releaseStatus == 2) {
              //下线
              return "#E6A23C";
            }
          },
          formatter: function (row) {
            return row.releaseStatus == 1 ? "发布中" : "未发布";
          },
        },
        {
          title: "进行状态",
          key: "advertStatus",
          align: "center",
          width: 160,
          textColor: function (row) {
            if (row.advertStatus == 1) {
              return "#E6A23C";
            } else if (row.advertStatus == 2) {
              return "#59C23A";
            } else if (row.advertStatus == 3) {
              //下线
              return "#F56C6C";
            }
          },
          formatter: function (row) {
            if (row.advertStatus == 1) {
              return "未开始";
            }
            if (row.advertStatus == 2) {
              return "进行中";
            }
            if (row.advertStatus == 3) {
              return "已结束";
            }
          },
        },
        {
          title: "创建时间",
          key: "createAt",
          width: 170,
          sortable: true,
          align: "center",
          searchable: false,
          formatter: function (row) {
            return formatDateTime(row.createAt);
          },
        },
        {
          title: "背景图",
          key: "backgroundImage",
          minWidth: 100,
          align: "center",
          formatter: function (row) {
            return `<img loading="lazy" height='100px' maxWidth="100px" style="display: inline-block;" src="${row.backgroundImage}" />`;
          },
        },
        {
          title: "操作",
          key: "handleBtn",
          minWidth: 130,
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
                    let vm = this;
                    openPage(vm, "bannerManage_advertising_addAdvertising", {
                      id: params.row.id,
                    });
                  },
                },
              },
              "编辑"
            );
            let btn2 = h(
              "el-button",
              {
                props: { size: "mini", type: "text" },
                on: {
                  click: () => {
                    this.$confirm(
                      `确定${
                        params.row.releaseStatus == "1" ? "下线" : "发布"
                      }该开屏广告?`,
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
                          id: params.row.id,
                        };
                        if (params.row.releaseStatus == "1") {
                          obj.releaseStatus = "2";
                        } else {
                          obj.releaseStatus = "1";
                        }
                        this.setOnlineOrOffline(obj);
                      })
                  },
                },
              },
              params.row.releaseStatus == "1" ? "下线" : "发布"
            );
            let btn3 = h(
              "el-button",
              {
                props: {
                  size: "mini",
                  type: "text",
                  disabled: params.row.releaseStatus == 1 ? true : false,
                },
                on: {
                  click: () => {
                    this.delScreenAdvert(params.row.id);
                  },
                },
              },
              "删除"
            );
            btns = [btn1, btn2, btn3];
            return h("div", btns);
          },
        },
      ];
      return arr;
    },
  },
  created() {},
  methods: {
    //分页获取开屏广告列表
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);
      subapi._w.bannerManage
        .getListScreenAdvert(this.pageOpitons)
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
    //删除开屏广告
    delScreenAdvert(id) {
      this.$confirm("此操作将永久删除该文件, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          subapi._w.bannerManage.delScreenAdvert({ id }).then((res) => {
            if (res.err === 0) {
              this.$message.success(res.msg);
              this.getDatas();
            } else {
              this.$message.error(res.msg);
            }
          });
        })
    },
    //设置banner上下线
    setOnlineOrOffline(obj) {
      subapi._w.bannerManage.setOnlineOrOfflineAdvert(obj).then((res) => {
        if (res.err === 0) {
          this.$message.success(res.msg);
          this.getDatas();
        } else {
          this.$message.error(res.msg);
        }
      });
    },
    //新增开屏广告
    addAdvert() {
      const vm = this;
      openPage(vm, "bannerManage_advertising_addAdvertising", { id: "s" });
    },
  },
};
</script>
<style lang="scss" scoped>
.todoList_main {
  padding: 0 14px;
}
</style>
