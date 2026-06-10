<template>
  <div class="integralManage_main">
    <el-tabs v-model="activeName" type="border-card" @tab-click="handleClick">
      <el-tab-pane name="1" label="任务中心管理">
        <xt-table-page
          class="xt_table_page"
          :columns="columns"
          :data="datas"
          :total="total"
          tableTitle="任务中心列表"
          :route-data="routeData"
          :buttons-in-row="false"
          :showPageSize="false"
          @on-change="getData"
        >
          <template slot="tableHeaderRight">
            <el-button type="primary" size="mini" @click="addTask"
              >新增任务</el-button
            >
            <el-button
              type="primary"
              size="mini"
              @click="copyUsername('/pages/taskCenter/index/index')"
              >复制任务中心链接</el-button
            >
            <el-button type="primary" size="mini" @click="bindUrl"
              >复制任务中心短链</el-button
            >
            <el-button type="primary" size="mini" @click="addPageSetting"
              >页面自定义设置</el-button
            >
          </template>
        </xt-table-page>
      </el-tab-pane>
      <el-tab-pane name="2" label="任务中心banner管理"> </el-tab-pane>
    </el-tabs>
    <!-- 新增/编辑 -->
    <AddPageSetting
      ref="addPageSettingRef"
      :drawDialogOptions="drawDialogOptions"
      @on-success="getDatas"
    />
  </div>
</template>

<script>
import subapi from "@/api/subapi";
import XtTablePage from "_c/XtTablePage/index";
import AddPageSetting from "@/xtcomponents/DrawDialog";
import { formatDateTime, openPage, copyUsername } from "@/utils/utils.js";
import { TaskType, TaskTypeList } from "@/utils/formatterConfig";
export default {
  components: { XtTablePage, AddPageSetting },
  data() {
    return {
      total: 0,
      id: "",
      datas: [],
      activeName: "1",
      routeData: { name: "taskCenter_taskManage_index" },
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
      ruleOptions: [
        {
          value: 1,
          label: "上线",
        },
        {
          value: 2,
          label: "下线",
        },
      ],
      ruleStatus: "", //上/下线状态
    };
  },
  computed: {
    columns() {
      let arr = [
        {
          title: "任务主标题",
          key: "mainTitle",
          align: "center",
          minWidth: 200,
          searchable: true,
        },
        {
          title: "类型",
          key: "taskType",
          width: 200,
          align: "center",
          searchable: true,
          selectlist: TaskTypeList,
          formatter: function (row) {
            return TaskType[row.taskType];
          },
        },
        {
          title: "千人千面模板ID",
          key: "templateId",
          minWidth: 160,
          align: "center",
        },
        {
          title: "千人千面模板名称",
          key: "templateName",
          minWidth: 150,
          align: "center",
        },
        {
          title: "任务状态",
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
            if (row.status == 1) {
              return "未开始";
            } else if (row.status == 2) {
              return "进行中";
            } else {
              return "已结束";
            }
          },
        },
        {
          title: "是否上线",
          key: "taskStatus",
          width: 120,
          align: "center",
          searchable: false,
          formatter: function (row) {
            return `<span style="color:${
              row.taskStatus == 1 ? "#59C23A" : "#F56C6C"
            }">${row.taskStatus == 1 ? "上线" : "下线"}</span>`;
          },
        },
        {
          title: "开始时间",
          key: "startTime",
          width: 160,
          sortable: true,
          align: "center",
          searchable: false,
          formatter: function (row) {
            return formatDateTime(row.startTime);
          },
        },
        {
          title: "结束时间",
          key: "endTime",
          width: 160,
          sortable: true,
          align: "center",
          searchable: false,
          formatter: function (row) {
            return formatDateTime(row.endTime);
          },
        },
        {
          title: "操作",
          key: "handleBtn",
          width: 240,
          align: "center",
          render: (h, params) => {
            let btns = [];
            let btn1 = h(
              "el-button",
              {
                props: { size: "small", type: "text" },
                on: {
                  click: () => {
                    let vm = this;
                    openPage(vm, "taskCenter_taskManage_addTask", {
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
                props: {
                  size: "small",
                  type: "text",
                  disabled: params.row.status == 2 ? true : false,
                },
                on: {
                  click: () => {
                    this.$confirm(
                      params.row.taskStatus == 1
                        ? "确定下线该任务?"
                        : "确定上线该任务?",
                      "提示",
                      {
                        confirmButtonText: "确定",
                        cancelButtonText: "取消",
                        type: "warning",
                      }
                    ).then(() => {
                      let obj = {
                        id: params.row.id,
                        taskStatus: params.row.taskStatus == 1 ? 2 : 1,
                      };
                      this.setOnlineOrOfflineTaskCenter(obj);
                    });
                  },
                },
              },
              params.row.taskStatus == 1 ? "下线" : "上线"
            );
            let btn3 = h(
              "el-button",
              {
                props: {
                  size: "small",
                  type: "text",
                },
                on: {
                  click: () => {
                    this.delTaskCenter(params.row.id);
                  },
                },
              },
              "删除"
            );
            let btn4 = h(
              "el-button",
              {
                props: {
                  size: "small",
                  type: "text",
                },
                on: {
                  click: () => {
                    const vm = this;
                    openPage(vm, "taskCenter_taskManage_taskRecord", {
                      id: params.row.id,
                    });
                  },
                },
              },
              "任务记录"
            );
            let btn5 = h(
              "el-button",
              {
                props: {
                  size: "mini",
                  type: "text",
                },
                on: {
                  click: () => {
                    this.$confirm("确定导出该记录?", "提示", {
                      confirmButtonText: "确定",
                      cancelButtonText: "取消",
                      type: "warning",
                    }).then(() => {
                      this.exportTaskFans({
                        taskId: params.row.id,
                      });
                    });
                  },
                },
              },
              "任务记录导出"
            );
            btns = [btn1, btn2, btn3, btn4, btn5];
            return h("div", btns);
          },
        },
      ];
      return arr;
    },
    // 弹窗表单配置
    drawDialogOptions() {
      let obj = {
        width: 550,
        title: "页面自定义配置",
        direction: "rtl",
        modal: true, //是否需要遮罩层
        labelPosition: "top",
        fieldList: [
          {
            title: "任务主标题颜色",
            fieldType: "colorPicker",
            key: "taskTitleColour",
            defaults: "",
            span: 12,
          },
          {
            title: "任务副标题颜色",
            fieldType: "colorPicker",
            key: "taskSubTitleColour",
            defaults: "",
            span: 12,
          },
          {
            title: "进度值颜色",
            fieldType: "colorPicker",
            key: "progressValueColor",
            defaults: "",
            span: 12,
          },
          {
            title: "奖品文案颜色",
            fieldType: "colorPicker",
            key: "prizeCopyColor",
            defaults: "",
            span: 12,
          },
          {
            title: "领取任务按钮颜色",
            fieldType: "colorPicker",
            key: "taskButtonColour",
            defaults: "",
            span: 12,
          },
          {
            title: "领取任务字体颜色",
            fieldType: "colorPicker",
            key: "taskTypefaceColour",
            defaults: "",
            span: 12,
          },
          {
            title: "领取按钮文案",
            fieldType: "input",
            key: "taskButtonCopy",
            defaults: "",
          },
          {
            title: "任务中心分享标题",
            fieldType: "input",
            key: "taskCenterShareTitle",
            defaults: "",
          },
          {
            title: "任务中心分享图(尺寸660*528)",
            fieldType: "pic",
            key: "taskCenterSharePicture",
            defaults: "",
            picOptions: {
              action: this.$baseUrl + "core/sys/upload",
            },
          },
          {
            title: "任务中心分享海报标题",
            fieldType: "input",
            key: "taskCenterPosterTitle",
            defaults: "",
          },
          {
            title: "任务中心分享海报图(尺寸:520*572,注:572为最高高度,可减小)",
            fieldType: "pic",
            key: "taskCenterPosterPicture",
            defaults: "",
            picOptions: {
              action: this.$baseUrl + "core/sys/upload",
            },
          },
          // {
          //   title: "任务中心是否展示在热门内容中",
          //   fieldType: "radio",
          //   key: "isTopContent",
          //   defaults: "",
          //   radioOptions: [
          //     {
          //       name: "展示",
          //       label: "1",
          //     },
          //     {
          //       name: "不展示",
          //       label: "2",
          //     },
          //   ],
          // },
          {
            title: "任务中心是否展示在最热活动列表中",
            fieldType: "radio",
            key: "isTopActivity",
            defaults: "",
            radioOptions: [
              {
                name: "展示",
                label: "1",
              },
              {
                name: "不展示",
                label: "2",
              },
            ],
          },
          {
            title: "任务中心背景图(尺寸750*1624)",
            fieldType: "pic",
            key: "pageBackground",
            defaults: "",
            span: 12,
            picOptions: {
              action: this.$baseUrl + "core/sys/upload",
            },
          },
          // {
          //   title: "热门内容模块展示图",
          //   fieldType: "pic",
          //   key: "topContentCoverImage",
          //   defaults: "",
          //   span: 12,
          //   picOptions: {
          //     action: this.$baseUrl + "core/sys/upload",
          //   },
          // },
          {
            title: "最热活动列表展示图(尺寸712*214)",
            fieldType: "pic",
            key: "topActivityCoverImage",
            defaults: "",
            span: 12,
            picOptions: {
              action: this.$baseUrl + "core/sys/upload",
            },
          },

        ],
        //校验字段
        fieldRules: {
          taskTitleColour: [
            { required: true, message: "请选择任务主标题颜色" },
          ],
          taskSubTitleColour: [
            { required: true, message: "请选择任务副标题颜色" },
          ],
          progressValueColor: [{ required: true, message: "请选择进度值颜色" }],
          prizeCopyColor: [{ required: true, message: "请选择奖品文案颜色" }],
          taskButtonColour: [
            { required: true, message: "请选择领取任务按钮颜色" },
          ],
          taskTypefaceColour: [
            { required: true, message: "请选择领取任务字体颜色" },
          ],
          taskCenterShareTitle: [
            { required: true, message: "请输入任务中心分享标题" },
          ],
          taskCenterPosterTitle: [
            { required: true, message: "请输入任务中心分享海报标题" },
          ],
          taskButtonCopy: [{ required: true, message: "请输入领取按钮文案" }],
          isTopContent: [
            { required: true, message: "请选择任务中心是否展示在热门内容中" },
          ],
          isTopActivity: [
            {
              required: true,
              message: "请选择任务中心是否展示在最热活动列表中",
            },
          ],
          pageBackground: [{ required: true, message: "请选择任务中心背景图" }],
          taskCenterSharePicture: [
            { required: true, message: "请选择任务中心分享图" },
          ],
          taskCenterPosterPicture: [
            { required: true, message: "请选择任务中心分享海报图" },
          ],
          // topContentCoverImage: [
          //   { required: true, message: "请选择热门内容模块展示图" },
          // ],
          topActivityCoverImage: [
            { required: true, message: "请选择最热活动列表展示图" },
          ],
        },
        menuApi: "taskManage",
        submitFun: "addOrUpTaskPageCustomRule", //提交接口
        detailFun: "getDetailsTaskPageCustomRule", //详情接口
      };
      return obj;
    },
  },
  created() {},
  methods: {
    //分页获取官方投稿列表
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);
      subapi._w.taskManage.getTaskCenterList(this.pageOpitons).then((res) => {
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
    handleClick() {
      if (parseInt(this.activeName) == 2) {
        this.$router.push({ name: "taskCenter_taskBanner_index" });
      }
    },
    //页面自定义配置
    addPageSetting() {
      this.$refs.addPageSettingRef.openDialog({
        id: "135a13eaa20242849a2292e34f536602",
      });
    },
    bindUrl() {
      subapi._w.activityManage
        .bindingUrlLink({
          pathValue: "/pages/home/index",
          queryPath: "/pages/taskCenter/index/index",
        })
        .then((res) => {
          if (res.err === 0) {
            this.copyUsername(res.data);
          } else {
            this.$message.error("生成失败,请重新生成");
          }
        });
    },
    // 新增规则
    addTask() {
      const vm = this;
      openPage(vm, "taskCenter_taskManage_addTask", { id: "s" });
    },
    //删除任务
    delTaskCenter(id) {
      this.$confirm("此操作将永久删除该任务, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          subapi._w.taskManage
            .delTaskCenter({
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
    exportTaskFans(val) {
      subapi._w.taskManage.exportTaskFans(val).then((res) => {
        const link = document.createElement("a");
        let blob = new Blob([res], {
          type: "application/vnd.ms-excel",
        });
        link.style.display = "none";
        link.href = URL.createObjectURL(blob);
        link.download = `任务完成记录.xlsx`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      });
    },
    // 设置任务上下线
    setOnlineOrOfflineTaskCenter(val) {
      subapi._w.taskManage.setOnlineOrOfflineTaskCenter(val).then((res) => {
        if (res.err === 0) {
          this.getDatas();
          this.$message.success(res.msg);
        } else {
          this.$message.error(res.msg);
        }
      });
    },
    // 关闭审核弹窗
    closeDialog() {
      this.id = "";
      this.manuscriptStatus = "";
    },
    copyUsername,
  },
};
</script>
<style lang="scss" scoped>
.integralManage_main {
  padding: 14px 14px 0;
}
</style>
