/**
  品牌故事
 */
<template>
  <div class="brandStory_main">
    <div class="title">品牌故事</div>
    <xt-table-page
      class="xt_table_page"
      :columns="columns"
      :data="datas"
      :total="total"
      tableTitle="品牌故事列表"
      :route-data="routeData"
      :buttons-in-row="false"
      :showPageSize="false"
      @on-change="getData"
    >
      <template slot="tableHeaderRight">
        <el-select
          class="approveBox"
          size="mini"
          style="width: 140px"
          clearable
          v-model="approveStatus"
          @change="approveChange"
          placeholder="状态"
        >
          <el-option
            v-for="ele in approveOptions"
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
          @click="addBrandStory()"
          >新增草稿</el-button
        >
      </template>
    </xt-table-page>
    <ContributeDialog ref="conDialog" />
    <!-- 新增草稿 -->
    <AddManuscript
      ref="addBrandStoryRef"
      :dialogOptions="dialogOptions"
      @on-success="getDatas"
    />
  </div>
</template>

<script>
import subapi from "@/api/subapi";
import XtTablePage from "_c/XtTablePage/index";
// 新增稿件
import AddManuscript from "_c/AddManuscriptDialog/index";
import ContributeDialog from "../../todoList/contributeDetail";
import { BrandStoryStatus } from "@/utils/formatterConfig";
import { formatDateTime, copyUsername } from "@/utils/utils.js";
export default {
  name: "content_brandStory",
  components: { XtTablePage, ContributeDialog, AddManuscript },
  data() {
    return {
      total: 0,
      id: "",
      datas: [],
      routeData: { name: "content_brandStory_index" },
      contributeDetailDialog: false, //投稿详情弹窗
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
      approveOptions: [
        {
          value: 1,
          label: "发布",
        },
        {
          value: 2,
          label: "未发布",
        },
      ],
      templateList:[],
      reviewDialog: false, //审核弹窗
      manuscriptStatus: "",
      approveStatus: "", //发布状态
      dialogTitle: "新增品牌故事发稿",
    };
  },
  computed: {
    columns() {
      let arr = [
        {
          title: "标题",
          key: "title",
          align: "center",
          minWidth: 200,
          searchable: true,
          showOverflowTooltip:true,
          //   link: true,
          eventHandler: (e) => {
            this.$refs.conDialog.openDialog(e.id);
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
          title: "状态",
          key: "storyStatus",
          width: 110,
          align: "center",
          searchable: false,
          textColor: function (row) {
            // 发布中
            if (row.storyStatus == 1) {
              return "#59C23A";
            } else if (row.storyStatus == 2) {
              //未发布
              return "#E6A23C";
            } else {
              return "#F56C6C";
            }
          },
          formatter: function (row) {
            return BrandStoryStatus[row.storyStatus];
          },
        },
        {
          title: "创建时间",
          key: "createAt",
          width: 160,
          sortable: true,
          align: "center",
          searchable: true,
          searchtype: "daterange",
          formatter: function (row) {
            return formatDateTime(row.createAt);
          },
        },
        {
          title: "分类",
          key: "brandType",
          align: "center",
          searchable: false,
          formatter: function (row) {
            return row.brandType==1?"品牌故事":"行业资讯";
          },
        },
        {
          title: "操作",
          key: "handleBtn",
          width: 250,
          align: "center",
          render: (h, params) => {
            let btns = [];
            let btn1 = h(
              "el-button",
              {
                props: { size: "mini", type: "text" },
                on: {
                  click: () => {
                    this.$confirm(
                      params.row.storyStatus == 2
                        ? "确定发布该稿件?"
                        : "确定下线该稿件?",
                      "提示",
                      {
                        confirmButtonText: "确定",
                        cancelButtonText: "取消",
                        type: "warning",
                      }
                    )
                      .then(() => {
                        this.setStoryStatus(params.row);
                      })
                      .catch(() => {
                        this.$message({
                          type: "info",
                          message: "已取消",
                        });
                      });
                  },
                },
              },
              params.row.storyStatus == 1 ? "下线" : "发布"
            );
            let btn2 = h(
              "el-button",
              {
                props: { size: "mini", type: "text" },
                on: {
                  click: () => {
                    this.dialogTitle = "编辑品牌故事发稿";
                    this.$refs.addBrandStoryRef.openDialog(params.row);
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
                    this.delBrandStory(params.row.id);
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
                    let str = `/pages/brand/detail?id=${params.row.id}`;
                    this.copyUsername(str);
                  },
                },
              },
              "复制链接"
            );
            let btn5 = h(
              "el-button",
              {
                props: { size: "mini", type: "text" },
                on: {
                  click: () => {
                    this.$router.push({name:"monitorReport_storyMonitor_index",params:{id:params.row.id}})
                  },
                },
              },
              "监测"
            );
            btns = [btn1, btn2, btn3, btn4,btn5];
            return h("div", btns);
          },
        },
      ];
      return arr;
    },
    // 弹窗表单配置
    dialogOptions() {
      let obj = {
        width: "900px",
        title: this.dialogTitle,
        labelPosition: "top",
        fieldList: [
          {
            title: "草稿封面 (建议上传362*240或同比例图片)",
            fieldType: "pic",
            key: "coverImage",
            defaults: "",
            picOptions: {
              action: this.$baseUrl + "/core/sys/upload",
            },
          },
          {
            title: "分类",
            fieldType: "select",
            key: "brandType",
            defaults: "",
            selectOptions: {
              list: [
                {
                  label: "品牌故事",
                  value: "1",
                },
                {
                  label: "行业资讯",
                  value: "3",
                },
              ],
              multiple: false,
            },
          },
          {
            title: "标题",
            fieldType: "input",
            key: "title",
            defaults: "",
          },
          {
            title: "千人千面模板名称",
            fieldType: "temSelect",
            key: "templateId",
            selectOptions: {
              list: this.templateList,
            },
            defaults: "",
          },
          {
            title: "主视频",
            fieldType: "video",
            key: "video",
            defaults: "",
            videoOptions: {
              action: this.$baseUrl + "/core/sys/upload",
            },
          },
          {
            title: "正文-1",
            fieldType: "richText",
            key: "content",
            defaults: "",
          },
          {
            title: "正文视频",
            fieldType: "video",
            key: "textVideo",
            defaults: "",
            videoOptions: {
              action: this.$baseUrl + "/core/sys/upload",
            },
          },
          {
            title: "正文-2",
            fieldType: "richText",
            key: "substance",
            defaults: "",
          },
        ],
        //校验字段
        fieldRules: {
          templateId: [{ required: true, message: "请选择千人千面模板" }],
          coverImage: [
            { required: true, message: "请上传草稿封面", trigger: "change" },
          ],
          // video: [
          //   { required: true, message: "请上传主视频", trigger: "change" },
          // ],
          title: [
            { required: true, message: "请输入稿件标题", trigger: "blur" },
            { max: 25, message: "长度不能超过 25 个字符", trigger: "blur" },
          ],
        },
        menuApi: "contents",
        submitFun: "addProStory",
        detailFun: "getStoryDetail",
      };
      return obj;
    },
  },
  created() {
    this.getListTemplate();
  },
  methods: {
    //分页获取官方投稿列表
    getDatas() {
      if (!this.approveStatus) delete this.pageOpitons.storyStatus;
      this.$store.commit("user/SET_TABLELOADING", true);
      subapi._w.contents.getbrandStory(this.pageOpitons).then((res) => {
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
        this.pageOpitons.storyStatus = this.approveStatus;
        this.getDatas();
      }
    },
    // 设置品牌故事状态
    setStoryStatus(row) {
      let obj = {
        id: row.id,
        storyStatus: row.storyStatus == 1 ? 2 : 1,
      };
      subapi._w.contents.setBrandStory(obj).then((res) => {
        if (res.err === 0) {
          this.$message.success(res.msg);
          this.getDatas();
        } else {
          this.$message.error(res.msg);
        }
      });
    },
    // 复制
    copyUsername,
    // 发布状态筛选
    approveChange() {
      this.pageOpitons.currpage = 1;
      this.pageOpitons.pagesize = 10;
      this.pageOpitons.storyStatus = this.approveStatus;
      this.getDatas();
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
    // 新增品牌故事
    addBrandStory() {
      this.dialogTitle = "新增品牌故事发稿";
      this.$refs.addBrandStoryRef.openDialog();
    },
    //删除品牌故事
    delBrandStory(id) {
      this.$confirm("此操作将永久删除该文件, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          subapi._w.contents.delBrandStory({ id }).then((res) => {
            if (res.err === 0) {
              this.$message.success(res.msg);
              this.getDatas();
            } else {
              this.$message.error(res.msg);
            }
          });
        })
        .catch(() => {
          this.$message({
            type: "info",
            message: "已取消",
          });
        });
    },
    // 关闭审核弹窗
    closeDialog() {
      this.id = "";
      this.manuscriptStatus = "";
    },
  },
};
</script>
// <style lang="scss">
// .enablingBtn {
//   background-color: #ff4d4f;
// }
//
</style>
<style lang="scss" scoped>
.brandStory_main {
  padding: 0 14px;
}
</style>
