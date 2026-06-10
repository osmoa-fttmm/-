var moment = require("moment");
import subapi from "@/api/subapi";
import {
  formatDateTime,
  copyUsername,
  openPage,
  exportData
} from "@/utils/utils.js";
import {
  ActivityType,
  ActivityStatus,
  pullNewType
} from "@/utils/formatterConfig";
export default {
  data() {
    return {
      total: 0,
      id: "",
      datas: [],
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
      loadingUrlShort: false,
      ruleOptions: [{
          value: 1,
          label: "已启用",
        },
        {
          value: 2,
          label: "未启用",
        },
      ],
      isAdd: true, //是否新增
      enabled: "", //启用状态
    }
  },
  computed: {
    columns() {
      let arr = [{
          title: "活动标题",
          key: "title",
          align: "center",
          searchable: true,
          minWidth: 200,
        },
        {
          title: "类型",
          key: "type",
          width: 150,
          align: "center",
          searchable: false,
          formatter: function (row) {
            return row.newChoice ? pullNewType[row.newChoice] : ActivityType[row.type];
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
          title: "活动状态",
          key: "status",
          width: 120,
          align: "center",
          searchable: false,
          textColor: function (row) {
            if (row.status == 1) {
              return "#E6A23C";
            } else if (row.status == 2) {
              return "#59C23A";
            } else {
              return "#F56C6C";
            }
          },
          formatter: function (row) {
            return ActivityStatus[row.status];
          },
        },
        {
          title: "开始时间",
          key: "startTime",
          width: 160,
          sortable: true,
          align: "center",
          searchtype: "daterange",
          formatter: function (row) {
            return row.startTime ? moment(row.startTime).format("YYYY-MM-DD HH:mm:ss") : "暂无";
          },
        },
        {
          title: "结束时间",
          key: "endTime",
          width: 160,
          sortable: true,
          align: "center",
          searchtype: "daterange",
          formatter: function (row) {
            return row.endTime ? moment(row.endTime).format("YYYY-MM-DD HH:mm:ss") : "暂无";
          },
        },
        {
          title: "更新时间",
          key: "updateAt",
          width: 160,
          sortable: true,
          align: "center",
          searchtype: "daterange",
          formatter: function (row) {
            return row.updateAt ? moment(row.updateAt).format("YYYY-MM-DD HH:mm:ss") : "暂无";
          },
        },
        {
          title: "操作",
          key: "handleBtn",
          minWidth: 260,
          align: "center",
          render: (h, params) => {
            let btns = [];
            let btn1 = h(
              "el-button", {
                props: {
                  size: "small",
                  type: "text"
                },
                on: {
                  click: () => {
                    if (this.actParams.type == 3) {
                      this.actParams.newChoice = params.row.newChoice;
                    }
                    this.actParams.id = params.row.id;
                    this.isAdd = false;
                  },
                },
              },
              "编辑"
            );
            let btn2 = h(
              "el-button", {
                props: {
                  size: "small",
                  type: "text"
                },
                on: {
                  click: () => {
                    this.delActivity(params.row.id);
                  },
                },
              },
              "删除"
            );
            let btn3 = h(
              "el-button", {
                props: {
                  size: "small",
                  type: "text"
                },
                on: {
                  click: () => {
                    const vm = this;
                    openPage(vm, "activityManage_activity_winningRecord", {
                      id: params.row.id
                    });
                  },
                },
              },
              "中奖记录"
            );
            let btn4 = h(
              "el-button", {
                props: {
                  size: "small",
                  type: "text"
                },
                on: {
                  click: () => {
                    this.$refs.pullNewListRef.openDialog({
                      activityId: params.row.id
                    })
                  },
                },
              },
              "拉新记录"
            );
            let btn5 = h(
              "el-button", {
                props: {
                  size: "mini",
                  type: "text"
                },
                on: {
                  click: () => {
                    let str;
                    switch (this.actParams.type) {
                      case 1:
                        str = "/pages/activity/lottery"
                        break;
                      case 2:
                        str = "/pages/activity/gatherLike"
                        break;
                      case 3:
                        str = "/pages/activity/pullNew"
                        break;
                      case 4:
                        str = "/pages/activity/leaderBoard"
                        break;
                      case 5:
                        str = "/pages/activity/questionnaire"
                        break;
                      default:
                        break;
                    }
                    this.copyUsername(str + `?id=${params.row.id}`);
                  },
                },
              },
              "复制链接"
            );
            let btn6 = h(
              "el-button", {
                props: {
                  size: "small",
                  type: "text"
                },
                on: {
                  click: () => {
                    this.$confirm(
                        `确定${
                        params.row.activityStatus == "1" ? "下线" : "上线"
                      }该问卷?`,
                        "提示", {
                          confirmButtonText: "确定",
                          cancelButtonText: "取消",
                          type: "warning",
                          center: true,
                        }
                      )
                      .then(() => {
                        let obj = {
                          id: params.row.id,
                          activityStatus: params.row.activityStatus == 1 ? 2 : 1,
                        };
                        this.setActivityOnlineOrOffline(obj);
                      })
                      .catch(() => {});
                  },
                },
              },
              params.row.activityStatus == 1 ? "下线" : "上线"
            );
            let btn7 = h(
              "el-button", {
                props: {
                  size: "mini",
                  type: "text"
                },
                on: {
                  click: () => {
                    this.$router.push({
                      name: "monitorReport_activityMonitor_index",
                      params: {
                        id: params.row.id
                      }
                    })
                  },
                },
              },
              "监测"
            );
            let btn8 = h(
              "el-button", {
                props: {
                  size: "mini",
                  type: "text"
                },
                on: {
                  click: () => {
                    this.$router.push({
                      name: "activityManage_praise_praiseRecord",
                      params: {
                        id: params.row.id
                      }
                    })
                  },
                },
              },
              "集赞记录"
            );
            let btn9 = h(
              "el-button", {
                props: {
                  size: "mini",
                  type: "text"
                },
                on: {
                  click: () => {
                    let obj = {
                      activityId: params.row.id
                    };
                    this.exportData(
                      this,
                      "activityManage",
                      "exportRelationAwarded",
                      obj,
                      "中奖人关系链路"
                    );
                  },
                },
              },
              "中奖人关系链路导出"
            );
            let btn10 = h(
              "el-button", {
                props: {
                  size: "mini",
                  type: "text"
                },
                on: {
                  click: () => {
                    let obj = {
                      activityId: params.row.id
                    };
                    this.exportData(
                      this,
                      "activityManage",
                      "exportFansRelationAwarded",
                      obj,
                      "拉新关系链路"
                    );
                  },
                },
              },
              "拉新关系链路导出"
            );
            let btn11 = h(
              "el-button", {
                props: {
                  size: "small",
                  type: "text"
                },
                on: {
                  click: () => {
                    const vm = this;
                    openPage(vm, "activityManage_pullNew_winningRecord", {
                      id: params.row.id
                    });
                  },
                },
              },
              "拉新完成记录"
            );
            let btn12 = h(
              "el-button", {
                props: {
                  size: "small",
                  type: "text"
                },
                on: {
                  click: () => {
                    let str;
                    switch (this.actParams.type) {
                      case 1:
                        str = "/pages/activity/lottery"
                        break;
                      case 2:
                        str = "/pages/activity/gatherLike"
                        break;
                      case 3:
                        str = "/pages/activity/pullNew"
                        break;
                      case 4:
                        str = "/pages/activity/leaderBoard"
                        break;
                      case 5:
                        str = "/pages/activity/questionnaire"
                        break;
                      default:
                        break;
                    }
                    this.creatUrlShort({
                      pathValue: "/pages/home/index",
                      queryPath: str,
                      param: params.row.id
                    });
                  },
                },
              },
              "活动短链"
            );
            let btn13 = h(
              "el-button", {
                props: {
                  size: "small",
                  type: "text"
                },
                on: {
                  click: () => {
                    let obj = {
                      activityId: params.row.id
                    };
                    this.exportData(
                      this,
                      "activityManage",
                      "exportReplyOneLevel",
                      obj,
                      "问卷记录"
                    );
                  },
                },
              },
              "导出问卷记录"
            );
            btns = [btn5, btn1];
            if (!params.row.newChoice || params.row.newChoice != "2") {
              btns.push(btn2)
            }
            if (this.actParams.type == 1) {
              btns.push(btn3, btn9)
            } else if (this.actParams.type == 2) {
              btns.push(btn8)
            } else if (this.actParams.type == 3) {
              btns.unshift(btn11, btn4, btn10)
            } else if (this.actParams.type == 5) {
              btns.unshift(btn6)
              btns.push(btn13)
            }
            btns.push(btn7, btn12);
            return h("div", btns);
          },
        },
      ];
      let obj = {
        title: "是否上线",
        key: "activityStatus",
        width: 150,
        align: "center",
        searchtype: "daterange",
        formatter: function (row) {
          return row.activityStatus == 1 ? "是" : "否";
        },
      }
      if (this.actParams.type == 5) {
        arr.splice(5, 0, obj)
      }
      return arr;
    },
  },
  methods: {
    //分页获取列表
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);
      subapi._w.activityManage
        .getActivityPageList(this.pageOpitons)
        .then((res) => {
          if (res.err === 0) {
            this.$store.commit("user/SET_TABLELOADING", false);
            this.datas = res.data.list;
            this.total = res.data.total;
          }
        });
    },
    creatUrlShort(obj) {
      if (this.loadingUrlShort) return;
      this.loadingUrlShort = true;
      subapi._w.activityManage.bindingUrlLink(obj).then((res) => {
        if (res.err === 0) {
          this.copyUsername(res.data);
          this.loadingUrlShort = false;
        } else {
          this.$message.error(res.msg);
        }
      });
    },
    //删除活动
    delActivity(id) {
      this.$confirm("此操作将永久删除该活动, 是否继续?", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        })
        .then(() => {
          subapi._w.activityManage.delActivity({
            id
          }).then((res) => {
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
    //上下线活动
    setActivityOnlineOrOffline(obj) {
      subapi._w.activityManage.setActivityOnlineOrOffline(obj).then((res) => {
        if (res.err === 0) {
          this.$message.success(res.msg);
          this.getDatas();
        } else {
          this.$message.error(res.msg);
        }
      });
    },
    copyUsername,
    exportData
  },
}
