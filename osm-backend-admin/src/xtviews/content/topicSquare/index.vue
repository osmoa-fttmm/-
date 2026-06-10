/**
  话题清单管理
 */
<template>
  <div class="roleManage_main" v-if="isAdd">
    <el-tabs v-model="activeName" type="border-card" @tab-click="handleClick">
      <el-tab-pane name="1" label="话题清单管理">
        <xt-table-page
          class="xt_table_page"
          :columns="columns"
          :data="datas"
          :total="total"
          tableTitle="话题清单管理列表"
          :route-data="routeData"
          :buttons-in-row="false"
          :showPageSize="false"
          @on-change="getData"
        >
          <template slot="tableHeaderRight">
            <el-button
              type="primary"
              size="mini"
              @click="copyUsername('/pages/home/themePlaza/index')"
              >话题广场链接</el-button
            >
            <el-button type="primary" size="mini" @click="bindUrl"
              >话题广场短链</el-button
            >
            <el-button type="primary" size="mini" @click="addAct"
              >新增话题清单</el-button
            >
          </template>
        </xt-table-page>
      </el-tab-pane>
      <el-tab-pane name="2" label="话题广场banner管理"> </el-tab-pane>
    </el-tabs>

    <!-- 新增/编辑 -->
    <TwentyFourAct
      ref="addTwentyFourRef"
      :title="title"
      :isShowFooter="isShowFooter"
      @on-success="getDatas"
    />
  </div>
</template>

<script>
var moment = require("moment");
import subapi from "@/api/subapi";
import XtTablePage from "_c/XtTablePage/index";
import TwentyFourAct from "./topicSquareAct.vue";
import { copyUsername, exportData } from "@/utils/utils.js";
import mrzzapi from "@/api/mrzzapi";

export default {
  components: { XtTablePage, TwentyFourAct },
  data() {
    return {
      activeName: "1",
      isAdd: true,
      datas: [],
      total: 0,
      title: "",
      urlShortTopicContent: "",
      templateList: [],
      isShowFooter: false,
      pinnedTopicId: null,
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
      routeData: { name: "content_topicSquare_index" },
    };
  },
  computed: {
    columns() {
      let arr = [
        {
          title: "话题标题",
          key: "title",
          align: "center",
          minWidth: 200,
          render: (h, params) => {
            const isPinned = String(params.row.id) === String(this.pinnedTopicId)
            if (isPinned) {
              return h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'center' } }, [
                h('el-tag', {
                  props: { size: 'mini', type: 'danger', effect: 'dark' },
                  style: { marginRight: '4px', flexShrink: '0' }
                }, '顶'),
                h('span', params.row.title)
              ])
            }
            return h('span', params.row.title)
          },
        },
        {
          title: "话题副标题",
          key: "subtitle",
          align: "center",
          minWidth: 200,
        },
        {
          title: "千人千面模板名称",
          key: "templateName",
          minWidth: 150,
          align: "center",
        },
        {
          title: "话题简介",
          key: "topicIntro",
          align: "center",
          width: 200,
          showOverflowTooltip: true,
        },
        {
          title: "话题关注人数",
          key: "followCount",
          align: "center",
        },
        {
          title: "话题投稿人数",
          key: "recordCount",
          align: "center",
        },
        {
          title: "话题点击人数",
          key: "clickCount",
          align: "center",
        },
        {
          title: "话题投稿开始时间",
          key: "startTime",
          width: 180,
          sortable: true,
          align: "center",
          searchtype: "daterange",
          formatter: function (row) {
            return row.startTime
              ? moment(row.startTime).format("YYYY-MM-DD HH:mm:ss")
              : "暂无";
          },
        },
        {
          title: "话题投稿结束时间",
          key: "endTime",
          width: 180,
          sortable: true,
          align: "center",
          searchtype: "daterange",
          formatter: function (row) {
            return row.endTime
              ? moment(row.endTime).format("YYYY-MM-DD HH:mm:ss")
              : "暂无";
          },
        },
        {
          title: "是否展示在小程序端",
          key: "status",
          width: 130,
          align: "center",
          searchtype: "daterange",
          formatter: function (row) {
            return row.status == 1 ? "是" : "否";
          },
        },
        {
          title: "操作",
          key: "handleBtn",
          width: 220,
          align: "center",
          render: (h, params) => {
            let btns = [];
            let btn0 = h(
              "el-button",
              {
                props: { size: "mini", type: "text" },
                on: {
                  click: () => {
                    let str = `/pages/home/themeHub/index?id=${params.row.id}`;
                    this.copyUsername(str);
                  },
                },
              },
              "复制链接"
            );
            let btn1 = h(
              "el-button",
              {
                props: {
                  size: "small",
                  type: "text",
                },
                on: {
                  click: () => {
                    this.$confirm(
                      `确定${
                        params.row.status == "1" ? "下线" : "上线"
                      }该话题?`,
                      "提示",
                      {
                        confirmButtonText: "确定",
                        cancelButtonText: "取消",
                        type: "warning",
                        center: true,
                      }
                    ).then(() => {
                      let obj = {
                        id: params.row.id,
                        status: params.row.status == 1 ? 2 : 1,
                      };
                      this.setGameStatus(obj);
                    });
                  },
                },
              },
              params.row.status == 1 ? "下线" : "上线"
            );
            let btn2 = h(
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
                    this.$refs.addTwentyFourRef.openDialog({
                      id: params.row.id,
                    });
                  },
                },
              },
              "编辑"
            );
            let btn3 = h(
              "el-button",
              {
                props: { size: "mini", type: "text" },
                on: {
                  click: () => {
                    this.delActivity(params.row.id);
                  },
                },
              },
              "删除"
            );
            let btn4 = h(
              "el-button",
              {
                props: { size: "mini", type: "text" },
                on: {
                  click: () => {
                    this.onExport(params.row.id, params.row.title);
                  },
                },
              },
              "导出发稿列表（新）"
            );
            const isPinned = String(params.row.id) === String(this.pinnedTopicId)
            let btn5 = h(
              "el-button",
              {
                props: { size: "mini", type: "text" },
                style: isPinned ? { color: '#E6A23C' } : {},
                on: {
                  click: () => {
                    if (isPinned) {
                      this.handleUnpin()
                    } else {
                      this.handleSetPin(params.row.id)
                    }
                  },
                },
              },
              isPinned ? "取消置顶" : "互动置顶"
            );
            btns = [btn0, btn1, btn2, btn3, btn4, btn5];
            return h("div", btns);
          },
        },
      ];
      return arr;
    },
  },
  created() {
    this.getListTemplate();
    this.fetchPinnedTopic();
  },
  methods: {
    handleClick() {
      if (parseInt(this.activeName) == 2) {
        this.$router.push({ name: "content_topicSquare_center" });
      }
    },
    //分页获取列表
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);
      subapi._w.activityManage.getTopiclList(this.pageOpitons).then((res) => {
        if (res.err === 0) {
          this.$store.commit("user/SET_TABLELOADING", false);
          this.datas = res.data.list;
          this.total = res.data.total;
        }
      });
    },
    //获取千人千面模板
    getListTemplate() {
      subapi._w.templateManage.getListTemplate({}).then((res) => {
        if (res.err === 0) {
          let arr = [];
          let rs = res.data.list;
          rs.forEach((ele) => {
            arr.push({
              label: ele.templateName,
              value: ele.id,
            });
          });
          this.templateList = arr;
        }
      });
    },
    //删除活动
    delActivity(id) {
      this.$confirm("此操作将永久删除该话题, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          subapi._w.activityManage
            .delOrUpTopic({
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
    getData(val) {
      if (val) {
        this.pageOpitons = val;
        this.pageOpitons.type = 8;
        this.getDatas();
      }
    },
    setGameStatus(obj) {
      subapi._w.activityManage.setTopicStatusCarousel(obj).then((res) => {
        if (res.err === 0) {
          this.$message.success(res.msg);
          this.getDatas();
        } else {
          this.$message.error(res.msg);
        }
      });
    },
    addAct() {
      this.title = "新增";
      this.isShowFooter = false;
      this.$refs.addTwentyFourRef.openDialog();
    },
    bindUrl() {
      let obj = {
        pathValue: "/pages/home/index",
        queryPath: "/pages/home/themePlaza/index",
      };
      subapi._w.activityManage.bindingUrlLink(obj).then((res) => {
        if (res.err === 0) {
          this.copyUsername(res.data);
        }
      });
    },
    onExport(topic_id,title) {
      this.$confirm("确定导出该记录?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          this.doExport2({ topic_id },title);
        })
        .catch(() => { });
    },
    doExport2(vars,title) {
      mrzzapi._z.bhTopicContributionManage.exportRecord(vars).then((res) => {
        const link = document.createElement("a");
        let blob = new Blob([res], { type: "application/vnd.ms-excel" });
        link.style.display = "none";
        link.href = URL.createObjectURL(blob);
        link.download = title + `.xlsx`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      });
    },
    // 查询当前置顶话题
    fetchPinnedTopic() {
      mrzzapi._z.topicPinManage.getPinned({}).then((res) => {
        if (res.code == 200 && res.data) {
          this.pinnedTopicId = res.data.topic_id
        } else {
          this.pinnedTopicId = null
        }
      }).catch(() => {
        this.pinnedTopicId = null
      })
    },
    // 设置置顶
    handleSetPin(topicId) {
      this.$prompt('请输入置顶标题（不超过4个字）', '互动置顶', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        inputPlaceholder: '请输入置顶标题（不超过4个字）',
        inputValidator: (val) => {
          if (!val || !val.trim()) {
            return '置顶标题不能为空'
          }
          if ([...val.trim()].length > 4) {
            return '置顶标题不能超过4个字'
          }
          return true
        },
      }).then(({ value }) => {
        mrzzapi._z.topicPinManage.setPin({
          topic_id: topicId,
          pin_title: value.trim(),
          admin_key: 'osm_topic_pin_admin_2026',
        }).then((res) => {
          if (res.code == 200) {
            this.$message.success('置顶成功')
            this.fetchPinnedTopic()
            this.getDatas()
          } else {
            this.$message.error(res.msg || '置顶失败')
          }
        }).catch(() => {
          this.$message.error('置顶请求失败')
        })
      }).catch(() => {})
    },
    // 取消置顶
    handleUnpin() {
      this.$confirm('确定取消当前话题的置顶?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }).then(() => {
        mrzzapi._z.topicPinManage.unpin({
          admin_key: 'osm_topic_pin_admin_2026',
        }).then((res) => {
          if (res.code == 200) {
            this.$message.success('取消置顶成功')
            this.fetchPinnedTopic()
            this.getDatas()
          } else {
            this.$message.error(res.msg || '取消置顶失败')
          }
        }).catch(() => {
          this.$message.error('取消置顶请求失败')
        })
      }).catch(() => {})
    },
    copyUsername,
    exportData,
  },
};
</script>
<style lang="scss" scoped>
.roleManage_main {
  padding: 20px 14px 0;
}
</style>
