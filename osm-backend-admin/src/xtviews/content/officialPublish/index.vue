/**
  官方发稿
 */
<template>
  <div class="officialPublish_main">
    <div class="title">官方发稿</div>
    <xt-table-page
      class="xt_table_page"
      ref="tableRef"
      :columns="columns"
      :data="datas"
      :total="total"
      tableTitle="官方发稿列表"
      :route-data="routeData"
      :buttons-in-row="false"
      :showPageSize="false"
      @on-change="getData"
      @selectChange="selectChange"
    >
      <template slot="tableHeaderRight">
        <el-select
          class="approveBox"
          size="mini"
          style="width: 140px"
          clearable
          v-model="recommend"
          @change="recommendChange"
          placeholder="是否为官方推荐"
        >
          <el-option
            v-for="ele in recommendOptions"
            :key="ele.value"
            :label="ele.label"
            :value="ele.value"
          >
          </el-option>
        </el-select>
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
          @click="addManuscript({ officialRelease: 1 })"
          >新增发稿</el-button
        >
      </template>
    </xt-table-page>
    <!-- 稿件详情 -->
    <ContributeDialog ref="conDialog" />
    <!-- 新增稿件 -->
    <!-- <AddManuscript
      ref="addManuscriptRef"
      :dialogOptions="dialogOptions"
      @on-success="getDatas"
    /> -->
    <AddManuscript
      ref="addManuscriptRef"
      :title="dialogTitle"
      :templateList="templateList"
      :themeList="themeList"
      :productList="productList"
      :virtuaUserList="virtuaUserList"
      @on-success="getDatas"
    />
    <!-- 审核弹窗 -->
    <el-dialog
      title="请选择审核结果"
      :visible.sync="reviewDialog"
      width="424px"
      custom-class="reviewDialog"
      @close="closeDialog"
    >
      <div style="text-align: center">
        <el-radio v-model="manuscriptStatus" label="1">审核通过</el-radio>
        <el-radio v-model="manuscriptStatus" label="2">审核不通过</el-radio>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button size="mini" @click="reviewDialog = false">取 消</el-button>
        <el-button size="mini" type="primary" @click="saveReview"
          >确 定</el-button
        >
      </span>
    </el-dialog>
    <!-- 官方推荐弹窗 -->
    <el-dialog
      :visible.sync="recommendDialog"
      width="500px"
      custom-class="reviewDialog"
      @close="closeDialog"
    >
      <div slot="title">
        <span
          ><svg
            t="1616408265785"
            class="icon"
            viewBox="0 0 1034 1024"
            version="1.1"
            xmlns="http://www.w3.org/2000/svg"
            p-id="2050"
            width="28"
            height="28"
            style="vertical-align: -7px"
          >
            <path
              d="M941.8 729L590.4 119.7c-14.8-43.2-61.7-66.2-104.9-51.4-24.2 8.3-43.1 27.2-51.4 51.4L82.8 729c-43.2 74.3-8.3 134.7 78.1 134.7h702.7c86.4 0 121.4-60.3 78.2-134.7zM464 292.6c25.9-26.7 68.6-27.3 95.2-1.3 0.5 0.4 0.9 0.9 1.3 1.3 12.8 13.8 19.7 32 19.1 50.8 0 17.2-26.7 145.5-34.9 238.9h-63.5c-7.6-93.4-36.2-221.7-36.2-238.9-0.5-18.8 6.3-37 19-50.8z m95.9 444.7c-26.7 25.3-68.6 25.3-95.3 0-26.3-26.3-26.3-69 0.1-95.2 26.3-26.3 69-26.3 95.2 0.1 26.3 26.2 26.3 68.8 0 95.1z"
              p-id="2051"
              fill="#F56C6C"
            ></path>
          </svg>
          请确认是否{{
            rowData.recommend == 1 ? "取消" : "给予"
          }}该稿件官方推荐</span
        >
      </div>

      <p style="color: #909399">
        请认真确认, 给予官方推荐的稿件名为:
        <span style="color: #f56c6c">{{ rowData.title || "" }}</span>
      </p>

      <span slot="footer" class="dialog-footer">
        <el-button size="mini" @click="recommendDialog = false"
          >取 消</el-button
        >
        <el-button
          size="mini"
          type="primary"
          @click="setRecommend"
          :loading="btnLoading"
          >{{ rowData.recommend == 1 ? "确 定" : "给 予" }}</el-button
        >
      </span>
    </el-dialog>
    <Review ref="reviewRef" />
  </div>
</template>

<script>
var _ = require("lodash");
import subapi from "@/api/subapi";
import XtTablePage from "_c/XtTablePage/index";
// 新增稿件
// import AddManuscript from "_c/AddManuscriptDialog/index";
import AddManuscript from "./addManuscript.vue";
import ContributeDialog from "../../todoList/contributeDetail";
import Review from "./review";
import { IssueStatus } from "@/utils/formatterConfig";
import { formatDateTime, copyUsername,exportData } from "@/utils/utils.js";
export default {
  name: "content_officialPublish",
  components: { XtTablePage, ContributeDialog, AddManuscript, Review },
  data() {
    return {
      total: 0,
      id: "",
      datas: [],
      routeData: { name: "content_officialPublish_index" },
      selectDatas: [],
      loading: false, //按钮loading
      contributeDetailDialog: false, //投稿详情弹窗
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
      approveOptions: [
        {
          value: 1,
          label: "发布中",
        },
        {
          value: 3,
          label: "未发布",
        },
      ],
      recommendOptions: [
        {
          value: 1,
          label: "是",
        },
        {
          value: 0,
          label: "否",
        },
      ],
      rowData: {}, //点击行数据
      recommend: "",
      btnLoading: false,
      recommendDialog: false, //官方推荐
      reviewDialog: false, //审核弹窗
      manuscriptStatus: "",
      approveStatus: "", //发布状态
      selectedList: [],
      themeList: [], //标签数据
      productList: [], //产品数据
      virtuaUserList: [], //发稿用户
      templateList:[],
      dialogTitle: "新增官方发稿",
    };
  },
  computed: {
    columns() {
      let arr = [
        {
          title: "稿件标题",
          key: "title",
          align: "center",
          minWidth: 250,
          searchable: true,
          link: true,
          showOverflowTooltip: true,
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
          searchable: true,
          align: "center",
        },
        {
          title: "状态",
          key: "manuscriptStatus",
          width: 120,
          align: "center",
          searchable: false,
          textColor: function (row) {
            // 发布中
            if (row.manuscriptStatus == 1) {
              return "#59C23A";
            } else if (row.manuscriptStatus == 3) {
              //未发布
              return "#E6A23C";
            } else {
              return "#F56C6C";
            }
          },
          formatter: function (row) {
            return IssueStatus[row.manuscriptStatus];
          },
        },
        {
          title: "发稿用户",
          key: "nickName",
          width: 160,
          align: "center",
          searchable: true,
          formatter: function (row) {
            return row.fans ? decodeURIComponent(row.fans.nickName) : "暂无";
          },
        },
        {
          title: "发稿时间",
          key: "createAt",
          width: 180,
          sortable: true,
          align: "center",
          searchable: true,
          searchtype: "daterange",
          formatter: function (row) {
            return formatDateTime(row.createAt);
          },
        },
        {
          title: "稿件分类",
          key: "themeList",
          width: 200,
          align: "center",
          formatter: function (row) {
            let str = "";
            if (row.themeList && row.themeList.length > 0) {
              for (let item of row.themeList) {
                str += `${item.themeName}、`;
              }
              str = str.slice(0, -1);
            } else {
              return "暂无";
            }
            return str;
          },
        },
        {
          title: "是否为官方推荐",
          key: "recommend",
          width: 130,
          align: "center",
          searchable: false,
          formatter: function (row) {
            return row.recommend == 1 ? "是" : "否";
          },
        },
        {
          title: "操作",
          key: "handleBtn",
          width: 200,
          align: "center",
          render: (h, params) => {
            let btns = [];
            let btn0 = h(
              "el-badge",
              {
                style: {
                  margin:
                    params.row.newestReplyCount == 0
                      ? "0 10px"
                      : "10px 25px 0 0",
                },
                props: {
                  value: params.row.newestReplyCount,
                  max: 99,
                  hidden: params.row.newestReplyCount == 0 ? true : false,
                },
              },
              [
                h(
                  "el-button",
                  {
                    style: { padding: "6px 2px" },
                    props: { size: "mini", type: "text" },
                    on: {
                      click: () => {
                        this.updateNewestCount({ id: params.row.id });
                        this.$refs.reviewRef.openDialog(params.row);
                      },
                    },
                  },
                  "评论"
                ),
              ]
            );
            let btn1 = h(
              "el-button",
              {
                props: { size: "mini", type: "text" },
                on: {
                  click: () => {
                    this.recommendDialog = true;
                    this.rowData = params.row;
                  },
                },
              },
              params.row.recommend == 1 ? "取消推荐" : "官方推荐"
            );
            let btn2 = h(
              "el-button",
              {
                props: { size: "small", type: "text" },
                on: {
                  click: () => {
                    this.$confirm(
                      params.row.manuscriptStatus == 2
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
                        if (params.row.manuscriptStatus == 1) {
                          // 下线
                          this.setManuscriptStatus(params.row);
                        } else if (params.row.manuscriptStatus) {
                          // 发布
                          let obj = {
                            idList: [params.row.id],
                            manuscriptStatus: 1,
                          };
                          this.manuscriptPass(obj);
                        }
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
              params.row.manuscriptStatus == 1 ? "下线" : "发布"
            );
            let btn3 = h(
              "el-button",
              {
                props: { size: "small", type: "text" },
                on: {
                  click: () => {
                    this.dialogTitle = "编辑官方发稿";
                    this.$refs.addManuscriptRef.openDialog(params.row);
                  },
                },
              },
              "编辑"
            );
            let btn4 = h(
              "el-button",
              {
                props: { size: "mini", type: "text" },
                on: {
                  click: () => {
                    let str = `/pages/home/detail?id=${params.row.id}`;
                    this.copyUsername(str);
                  },
                },
              },
              "复制小程序链接"
            );
            let btn5 = h(
              "el-button",
              {
                props: { size: "mini", type: "text" },
                on: {
                  click: () => {
                    this.$router.push({name:"monitorReport_manuscriptMonitor_index",params:{id:params.row.id}})
                  },
                },
              },
              "监测"
            );
            let btn6 = h(
              "el-button",
              {
                props: { size: "mini", type: "text" },
                on: {
                  click: () => {
                    this.onExport({recordId:params.row.id});
                  },
                },
              },
              "导出评论"
            );
            let btn7 = h(
              "el-button",
              {
                props: {
                  size: "small",
                  type: "text",
                },
                on: {
                  click: () => {
                    if (params.row.urlShort) {
                      this.copyUsername(params.row.urlShort);
                    } else {
                      this.creatUrlShort({
                        pathValue:"/pages/home/index",
                        queryPath: "/pages/home/detail",
                        param: params.row.id,
                      });
                    }
                  },
                },
              },
              "笔记短链"
            );
            btns = [btn0, btn1, btn2, btn3, btn4,btn5,btn6,btn7];
            return h("div", btns);
          },
        },
      ];
      return arr;
    },
    // 弹窗表单配置
    dialogOptions() {
      let obj = {
        width: "1000px",
        title: this.dialogTitle,
        labelPosition: "top",
        fieldList: [
          {
            title:
              "稿件图片,请选择一项作为封面图 (建议上传350*500或同比例图片)",
            fieldType: "pics",
            key: "picture",
            defaults: [],
            picOptions: {
              action: this.$baseUrl + "core/sys/upload",
              limit: 9,
            },
          },
          {
            title: "稿件标题",
            fieldType: "input",
            key: "title",
            defaults: "",
          },
          {
            title: "正文",
            fieldType: "richText",
            key: "content",
            defaults: "",
          },
          {
            title: "上传视频",
            fieldType: "video",
            key: "video",
            defaults: "",
            videoOptions: {
              action: this.$baseUrl + "core/sys/upload",
              limit: 1,
            },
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
            title: "选择标签",
            fieldType: "select",
            key: "themeIdList",
            defaults: [],
            selectOptions: {
              list: this.themeList,
              multiple: true,
            },
          },
          {
            title: "关联产品",
            fieldType: "select",
            key: "productIdList",
            defaults: [],
            selectOptions: {
              list: this.productList,
              multiple: true,
            },
          },
          {
            title: "初始点赞数( 默认为0 )",
            fieldType: "input",
            key: "praise",
            defaults: 0,
          },
          {
            title: "初始收藏数( 默认为0 )",
            fieldType: "input",
            key: "collect",
            defaults: 0,
          },
          {
            title: "排序位置( 默认为0, 数值越大越靠前 )",
            fieldType: "input",
            key: "sortValue",
            defaults: 0,
          },
          {
            title: "是否上线",
            fieldType: "radio",
            key: "manuscriptStatus",
            defaults: "",
            radioOptions: [
              { name: "上线", label: 1 },
              { name: "不上线", label: 3 },
            ],
          },
          {
            title: "发稿用户",
            fieldType: "select",
            key: "userId",
            defaults: "",
            selectOptions: {
              list: this.virtuaUserList,
              multiple: false,
            },
          },
        ],
        //校验字段
        fieldRules: {
          templateId: [{ required: true, message: "请选择千人千面模板" }],
          picture: [
            { required: true, message: "请选择稿件图片", trigger: "change" },
          ],
          title: [
            { required: true, message: "请输入稿件标题", trigger: "blur" },
            { max: 25, message: "长度不能超过 25 个字符", trigger: "blur" },
          ],
          praise: [
            { required: true, message: "请输入初始点赞数", trigger: "blur" },
          ],
          collect: [
            { required: true, message: "请输入初始收藏数", trigger: "blur" },
          ],
          sortValue: [
            { required: true, message: "请输入排序位置", trigger: "blur" },
          ],
          themeIdList: [
            { required: true, message: "请选择标签", trigger: "change" },
          ],
          manuscriptStatus: [
            { required: true, message: "请选择是否上线", trigger: "change" },
          ],
          userId: [
            { required: true, message: "请选择发稿用户", trigger: "change" },
          ],
        },
        menuApi: "contents",
        submitFun: "addOrUp",
        detailFun: "getContributesDetail",
      };
      return obj;
    },
  },
  created() {
    this.init();
  },
  methods: {
    init() {
      this.getListTemplate();
      this.getThemeList();
      this.getProList();
      this.getVirtuaUser();
    },
    creatUrlShort(obj) {
      if(this.loadingUrlShort) return;
      this.loadingUrlShort = true;
      subapi._w.activityManage.bindingUrlLink(obj).then((res) => {
        if (res.err === 0) {
          this.copyUsername(res.data);
          this.loadingUrlShort = false;
        }else{
          this.$message.error(res.msg);
        }
      });
    },

    //分页获取官方投稿列表
    getDatas() {
      if (!this.approveStatus) delete this.pageOpitons.manuscriptStatus;
      if (this.recommend!=0&&this.recommend!=1) delete this.pageOpitons.recommend;
      this.$store.commit("user/SET_TABLELOADING", true);
      subapi._w.contents.getOfficialPublish(this.pageOpitons).then((res) => {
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
        this.pageOpitons.manuscriptStatus = this.approveStatus;
        this.pageOpitons.recommend = this.recommend;
        this.getDatas();
      }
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
    // 获取标签数据
    getThemeList() {
      subapi._w.contents.getTheme({}).then((res) => {
        if (res.err === 0) {
          let arr = [];
          let rs = res.data.list;
          if (res.data.total > 0) {
            rs.forEach((ele) => {
              arr.push({
                label: ele.themeName,
                value: ele.id,
              });
            });
          }
          this.themeList = arr;
        }
      });
    },
    // 获取产品数据
    getProList() {
      subapi._w.contents.getProductList({}).then((res) => {
        if (res.err === 0) {
          let arr = [];
          let rs = res.data.list;
          if (res.data.total > 0) {
            rs.forEach((ele) => {
              arr.push({
                label: ele.title,
                value: ele.id,
              });
            });
          }
          this.productList = arr;
        }
      });
    },
    // 获取发稿用户
    getVirtuaUser() {
      subapi._w.contents.getListByVirtualUser({}).then((res) => {
        if (res.err === 0) {
          let arr = [];
          let rs = res.data.list;
          if (res.data.total > 0) {
            rs.forEach((ele) => {
              arr.push({
                label: ele.nickName,
                value: ele.openid,
              });
            });
          }
          this.virtuaUserList = arr;
        }
      });
    },
    // 更新稿件评论数量为0
    updateNewestCount(val) {
      subapi._w.contents.updateNewestCount(val).then((res) => {
        if (res.err === 0) {
          this.getDatas();
          this.$store.dispatch('updateReviewNum')
        }
      });
    },
    // 单个审核
    singleReview(id) {
      this.id = id;
      this.reviewDialog = true;
    },
    // 提交审核结果
    saveReview() {
      let obj = {
        idList: this.id ? [this.id] : [...this.selectedList],
        manuscriptStatus: this.manuscriptStatus,
      };
      if (this.manuscriptStatus) {
        subapi._w.contents.setManuscriptPass(obj).then((res) => {
          if (res.err === 0) {
            this.getDatas();
          } else {
            this.$message.error();
          }
        });
      } else {
        this.$message({
          message: "请选择任意一项审核结果",
          type: "warning",
        });
      }
      this.reviewDialog = false;
    },
    // 设置稿件下线
    setManuscriptStatus(row) {
      let obj = {
        idList: [row.id],
        manuscriptStatus: 3,
      };
      subapi._w.contents.setManuscriptRefuse(obj).then((res) => {
        if (res.err === 0) {
          this.$message.success(res.msg);
          this.getDatas();
        } else {
          this.$message.error(res.msg);
        }
      });
    },
    // 设置稿件通过
    manuscriptPass(val) {
      subapi._w.contents.setManuscriptPass(val).then((res) => {
        if (res.err === 0) {
          this.getDatas();
          this.$message.success(res.msg);
        } else {
          this.$message.error(res.msg);
        }
      });
    },
    onExport(obj) {
      this.exportData(
        this,
        "contents",
        "exportReplyOneLevel",
        obj,
        "评论记录"
      );
    },
    // 复制
    copyUsername,
    exportData,
    //设置官方推荐
    setRecommend() {
      let obj = {
        id: this.rowData.id,
        recommend: this.rowData.recommend == 0 ? 1 : 0,
      };
      this.btnLoading = true;
      subapi._w.contents.setOfficialRecommend(obj).then((res) => {
        if (res.err === 0) {
          this.btnLoading = true;
          this.recommendDialog = false;
          this.$message.success(res.msg);
          this.getDatas();
        } else {
          this.$message.error(res.msg);
        }
      });
    },
    // 发布状态筛选
    approveChange() {
      this.pageOpitons.currpage = 1;
      this.pageOpitons.pagesize = 10;
      this.pageOpitons.manuscriptStatus = this.approveStatus;
      this.$refs.tableRef.resetPage();
      this.getDatas();
    },
    // 是否是官方推荐
    recommendChange() {
      this.pageOpitons.currpage = 1;
      this.pageOpitons.pagesize = 10;
      this.pageOpitons.recommend = this.recommend;
      this.$refs.tableRef.resetPage();
      this.getDatas();
    },
    selectChange(val) {
      let arr = [];
      if (val.length > 0) {
        val.forEach((ele) => {
          if (ele.manuscriptStatus != 1) {
            arr.push(ele.id);
          }
        });
      }
      this.selectedList = arr;
    },
    //处理按钮名
    formatBtnName(val) {
      if (val === 0) {
        return "审核";
      } else if (val === 1) {
        return "下线";
      } else if (val === 3) {
        return "未发布";
      }
    },
    // 新增发稿
    addManuscript(val) {
      this.dialogTitle = "新增官方发稿";
      this.$refs.addManuscriptRef.openDialog(val);
    },
    // 关闭审核弹窗
    closeDialog() {
      this.id = "";
      this.btnLoading = false;
      this.manuscriptStatus = "";
    },
  },
};
</script>
<style lang="scss" scoped>
.officialPublish_main {
  padding: 0 14px;
}
</style>
