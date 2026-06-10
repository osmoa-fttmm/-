/**
  直播管理
 */
<template>
  <div class="roleManage_main">
    <div class="title">直播管理</div>
    <xt-table-page
      class="xt_table_page"
      ref="tableRef"
      :columns="columns"
      :data="datas"
      :total="total"
      tableTitle="直播列表"
      :route-data="routeData"
      :buttons-in-row="false"
      :showPageSize="false"
      @on-change="getData"
    >
      <template slot="tableHeaderRight">
        <el-select
          class="approveBox"
          size="mini"
          style="width: 140px; margin-right: 5px"
          clearable
          v-model="liveSort"
          @change="liveSortChange"
          placeholder="分类"
        >
          <el-option
            v-for="ele in liveOptions"
            :key="ele.value"
            :label="ele.label"
            :value="ele.value"
          >
          </el-option>
        </el-select>
        <el-button
          style="margin-left: 16px"
          type="primary"
          size="mini"
          @click="addLive"
          >新增</el-button
        >
      </template>
    </xt-table-page>
    <!-- 新增/编辑 -->
    <AddLive
      ref="addLiveRef"
      :title="title"
      :isShowFooter="isShowFooter"
      @on-success="getDatas"
    />
  </div>
</template>

<script>
var moment = require("moment");
import subapi from "@/api/subapi";
import AddLive from "./addLive";
import { formatDateTime } from "@/utils/utils.js";
import XtTablePage from "_c/XtTablePage/index";
export default {
  components: { XtTablePage, AddLive },
  data() {
    return {
      total: 0,
      id: "",
      datas: [],
      title: "",
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
      ruleOptions: [
        {
          value: 1,
          label: "已启用",
        },
        {
          value: 2,
          label: "未启用",
        },
      ],
      liveSort: "",
      liveOptions: [
        {
          value: 1,
          label: "直播",
        },
        {
          value: 2,
          label: "回放",
        },
        {
          value: 3,
          label: "预约直播",
        },
      ],
      isAdd: true, //是否新增
      enabled: "", //启用状态
      isShowFooter: false,
      liveType: {
        1: "直播",
        2: "回放",
        3: "预约直播",
        4: "视频号"
      },
      routeData: { name: "activityManage_liveBroadcast_index" },
    };
  },
  computed: {
    columns() {
      let arr = [
        {
          title: "标题",
          key: "title",
          align: "center",
          searchable: true,
          minWidth: 160,
          link: true,
          showOverflowTooltip: true,
          eventHandler: (e) => {
            this.title = "详情";
            this.isShowFooter = true;
            this.$refs.addLiveRef.openDialog({ id: e.id });
          },
        },
        {
          title: "类型",
          key: "type",
          width: 110,
          align: "center",
          searchable: false,
          textColor: function (row) {
            let str;
            if (row.type == 1) {
              str = "#59C23A";
            } else if (row.type == 2) {
              str = "#E6A23C";
            } else if (row.type == 3) {
              str = "#FBBD0A";
            } else {
              str = "#F56C6C";
            }
            return str;
          },
          formatter: function (row) {
            let str;
            if (row.type == 1) {
              str = "直播";
            } else if (row.type == 2) {
              str = "回放";
            } else if (row.type == 3) {
              str = "预约直播";
            } else {
              str = "视频号";
            }
            return str;
          },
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
          width: 150,
          align: "center",
        },
        {
          title: "直播链接",
          key: "liveLink",
          align: "center",
          minWidth: 250,
          formatter: function (row) {
            return row.liveLink ? row.liveLink : "暂无";
          },
        },
        {
          title: "回放链接",
          key: "playback",
          align: "center",
          minWidth: 250,
          formatter: function (row) {
            return row.playback ? row.playback : "暂无";
          },
        },
        {
          title: "点赞量",
          key: "praiseCount",
          align: "center",
          width: 120,
          sortable: true,
          formatter: function (row) {
            return row.praiseCount ? row.praiseCount : 0;
          },
        },
        {
          title: "观看量",
          key: "watchCount",
          align: "center",
          width: 120,
          sortable: true,
          formatter: function (row) {
            return row.watchCount ? row.watchCount : 0;
          },
        },
        {
          title: "预约时间",
          key: "orderTime",
          width: 170,
          sortable: true,
          align: "center",
          formatter: function (row) {
            return row.orderTime ? formatDateTime(row.orderTime) : "暂无";
          },
        },
        {
          title: "创建时间",
          key: "createAt",
          width: 170,
          sortable: true,
          align: "center",
          formatter: function (row) {
            return formatDateTime(row.createAt);
          },
        },
        {
          title: "更新时间",
          key: "updateAt",
          width: 180,
          sortable: true,
          align: "center",
          searchtype: "daterange",
          formatter: function (row) {
            return row.updateAt ? formatDateTime(row.updateAt) : "无";
          },
        },
        {
          title: "封面图",
          key: "coverImage",
          width: 120,
          align: "center",
          formatter: function (row) {
            return row.coverImage
              ? `<img height='60px' style="display: inline-block;vertical-align: middle;" src="${row.coverImage}" />`
              : "暂无";
          },
        },
        {
          title: "状态",
          key: "status",
          width: 100,
          align: "center",
          searchable: false,
          textColor: function (row) {
            return row.status == 1 ? "#59C23A" : "#F56C6C";
          },
          formatter: function (row) {
            return row.status == 1 ? "上线" : "下线";
          },
        },
        {
          title: "操作",
          key: "handleBtn",
          width: 220,
          align: "center",
          render: (h, params) => {
            return h("div", [
              h(
                "el-button",
                {
                  props: { size: "small", type: "text" },
                  on: {
                    click: () => {
                      let str =
                        (params.row.status == 1 ? "是否下线该" : "是否上线该") +
                        this.liveType[params.row.type] +
                        "?";
                      this.$confirm(str, "提示", {
                        confirmButtonText: "确定",
                        cancelButtonText: "取消",
                        type: "warning",
                      })
                        .then(() => {
                          let obj = {
                            id: params.row.id,
                            status: params.row.status == 1 ? 2 : 1,
                          };
                          this.setLiveOnlineOrOffline(obj);
                        })
                        .catch(() => {});
                    },
                  },
                },
                params.row.status == 1 ? "下线" : "上线"
              ),
              h(
                "el-button",
                {
                  style: {
                    display: this.isBackPlay(params.row)
                      ? "inline-block"
                      : "none",
                  },
                  props: { size: "small", type: "text" },
                  on: {
                    click: () => {
                      this.setPlayback(params.row.id);
                    },
                  },
                },
                "设为回放"
              ),
              h(
                "el-button",
                {
                  props: { size: "small", type: "text" },
                  on: {
                    click: () => {
                      this.title = "编辑";
                      this.isShowFooter = false;
                      this.$refs.addLiveRef.openDialog({ id: params.row.id });
                    },
                  },
                },
                "编辑"
              ),
              h(
                "el-button",
                {
                  props: { size: "small", type: "text" },
                  on: {
                    click: () => {
                      this.delLiveBroadcast(params.row.id);
                    },
                  },
                },
                "删除"
              ),
              h(
                "el-button",
                {
                  props: { size: "mini", type: "text" },
                  on: {
                    click: () => {
                      this.$router.push({
                        name: "monitorReport_activityMonitor_index",
                        params: { id: params.row.id },
                      });
                    },
                  },
                },
                "监测"
              ),
            ]);
          },
        },
      ];
      return arr;
    },
  },
  created() {},
  methods: {
    //分页获取列表
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);
      subapi._w.activityManage.getLivePageList(this.pageOpitons).then((res) => {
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
    //设置上下线
    setLiveOnlineOrOffline(val) {
      subapi._w.activityManage.setLiveOnlineOrOffline(val).then((res) => {
        if (res.err === 0) {
          this.$message.success(res.msg);
          this.getDatas();
        } else {
          this.$message.error(res.msg);
        }
      });
    },
    //设置为回放
    setPlayback(id) {
      this.$confirm("将该直播设置为回放?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          subapi._w.activityManage
            .setPlayback({
              id,
            })
            .then((res) => {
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
    liveSortChange() {
      this.pageOpitons.currpage = 1;
      this.pageOpitons.pagesize = 10;
      this.pageOpitons.type = this.liveSort;
      this.$refs.tableRef.resetPage();
      this.getDatas();
    },
    //删除活动
    delLiveBroadcast(id) {
      this.$confirm("此操作将永久删除该活动, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          subapi._w.activityManage
            .delLiveBroadcast({
              id,
            })
            .then((res) => {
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
    isBackPlay(row) {
      if (row.type == 2) {
        return false;
      } else {
        if (
          row.type == 3 &&
          row.liveLink &&
          moment(row.orderTime).valueOf() < Date.now()
        ) {
          return true;
        } else if (row.type == 1) {
          return true;
        } else {
          return false;
        }
      }
    },
    // 新增活动
    addLive() {
      this.title = "新增";
      this.isShowFooter = false;
      this.$refs.addLiveRef.openDialog();
    },
  },
};
</script>
<style lang="scss" scoped>
.roleManage_main {
  padding: 0 14px;
}
</style>
