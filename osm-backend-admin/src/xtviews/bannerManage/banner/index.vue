/**
  BANNER管理
 */
<template>
  <div class="todoList_main">
    <div class="title">小程序banner列表管理</div>
    <xt-table-page 
      class="xt_table_page" 
      stripe="true"
      :columns="columns" 
      :data="datas" 
      :total="total" 
      tableTitle="小程序banner列表管理"
      tableTitleTips="*社区笔记banner请配置与笔记相关的，会员banner配置与活动相关的" 
      :route-data="routeData" 
      :buttons-in-row="false"
      :showPageSize="false" 
      @on-change="getData"
    >

      <template slot="tableHeaderRight">
        <el-button type="text" size="small" @click="imgDialogNote = true">查看社区笔记banner位置示例</el-button>
        <el-button type="text" size="small" @click="imgDialogActivity = true">查看会员活动banner位置示例</el-button>
        <el-button size="mini" type="primary" @click="addBanner">新增banner</el-button>
      </template>
    </xt-table-page>
    <!-- 新增/编辑 -->
    <AddBanner ref="addBannerRef" :drawDialogOptions="drawDialogOptions" :isShowFooter="isShowFooter"
      @on-success="getDatas" />
    <el-dialog :visible.sync="imgDialogNote" custom-class="imgDialogNote" width="550px">
      <img style="width: 518px; height: 850px; margin: 0 auto"
        src="https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uat/img_v2_c1f0d805-a0e3-46ec-9942-42a7ccad35eg.jpg"
        alt="" />
    </el-dialog>
    <el-dialog :visible.sync="imgDialogActivity" custom-class="imgDialogActivity" width="550px">
      <img style="width: 498px; height: 853px; margin: 0 auto"
        src="https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uat/img_v2_858c151d-3de5-4777-a913-8ebaf4c18bdg.jpg"
        alt="" />
    </el-dialog>
  </div>
</template>

<script>
import subapi from "@/api/subapi";
import XtTablePage from "_c/XtTablePage/index";
import AddBanner from "@/xtcomponents/DrawDialog";
import { BannerPosition,BannerType,LinkType } from "@/utils/formatterConfig";
import { formatDateTime } from "@/utils/utils.js";
export default {
  components: { XtTablePage, AddBanner },
  data() {
    return {
      total: 0,
      id: "",
      datas: [],
      routeData: { name: "bannerManage_banner_index" },
      contributeDetailDialog: false, //投稿详情弹窗
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
      templateList: [],
      dialogTitle: "",
      isShowFooter: false,
      imgDialogNote: false,
      imgDialogActivity: false,
    };
  },
  computed: {
    columns() {
      let arr = [
        {
          title: "banner标题",
          key: "title",
          minWidth: 250,
          align: "center",
          fixed:"left",
          searchable: false,
        },
        {
          title: "链接地址",
          key: "link",
          minWidth: 180,
          align: "center",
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
          title: "状态",
          key: "status",
          align: "center",
          formatter: function (row) {
            // return `<span style="color:${row.status == 1 ? "#59C23A" : "#F56C6C"
            //   }">${row.status == 1 ? "上线" : "下线"}</span>`;
            return  `<span class="el-tag ${row.status == 1 ? "el-tag--success" : "el-tag--danger"}  el-tag--medium el-tag--dark">${row.status == 1 ? "上线" : "下线"}</span>`
          },
        },
        {
          title: "banner位置",
          key: "position",
          width: 180,
          align: "center",
          searchable: false,
          formatter: function (row) {
            return BannerPosition[row.position];
          },
        },
        {
          title: "排序(越大越靠前)",
          key: "sort",
          width: 120,
          align: "center",
  
        },
        {
          title: "创建时间",
          key: "createAt",
          width: 200,
          sortable: true,
          align: "center",
          searchable: false,
          formatter: function (row) {
            return formatDateTime(row.createAt);
          },
        },
        {
          title: "跳转链接类型",
          key: "linkType",
          width: 180,
          align: "center",
          fixed:"right",
          searchable: false,
          filters:"linkType",
          filterPlacement:"bottom-end",
          formatter: function (row) {
            return  `<span class="el-tag el-tag--info  el-tag--medium el-tag--light">${LinkType[row.linkType]}</span>`
            // return LinkType[row.linkType];
          },
        },
        {
          title: "banner类型",
          key: "bannerType",
          width: 180,
          align: "center",
          searchable: false,
          fixed:"right",
          formatter: function (row) {
            return  `<span class="el-tag el-tag--info el-tag--medium el-tag--plain">${BannerType[row.bannerType]}</span>`
            // return BannerType[row.bannerType];
          },
        },
        {
          title: "banner封面",
          key: "url",
          width: 160,
          align: "center",
          fixed:"right",
          formatter: function (row) {
            return `<img loading="lazy" width='100%' src="${row.url}" />`;
          },
        },
        {
          title: "操作",
          key: "handleBtn",
          minWidth: 130,
          align: "center",
          fixed:"right",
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
                    this.dialogTitle = "编辑Banner";
                    this.isShowFooter = false;
                    this.$refs.addBannerRef.openDialog(params.row);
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
                      `确定${params.row.status == "1" ? "下线" : "上线"
                      }该Banner?`,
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
                          position: params.row.position,
                        };
                        if (params.row.status == "1") {
                          obj.status = "2";
                        } else {
                          obj.status = "1";
                        }
                        this.setOnlineOrOffline(obj);
                      })
                  },
                },
              },
              params.row.status == "1" ? "下线" : "上线"
            );
            let btn3 = h(
              "el-button",
              {
                props: { size: "mini", type: "text" },
                on: {
                  click: () => {
                    this.delBanner(params.row.id);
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
    // 弹窗表单配置
    drawDialogOptions() {
      let obj = {
        width: "30%",
        title: this.dialogTitle,
        direction: "rtl",
        modal: true,
        labelPosition: "top",
        fieldList: [
          {
            title: "banner标题",
            fieldType: "input",
            key: "title",
            defaults: "",
          },
          {
            title: "banner类型",
            fieldType: "select",
            key: "bannerType",
            defaults: "",
            selectOptions: {
              list: [
                {
                  label: "社区笔记banner",
                  value: "1",
                },
                {
                  label: "会员活动banner",
                  value: "2",
                },
                {
                  label: "开单助手积分商城banner",
                  value: "3",
                },
                {
                  label: "培训通首页banner",
                  value: "4",
                },
                {
                  label: "会员首页banner",
                  value: "5",
                }
              ],
              multiple: false,
            },
          },
          {
            title: "banner位置",
            fieldType: "select",
            key: "position",
            defaults: "",
            selectOptions: {
              list: [
                {
                  label: "主banner",
                  value: "1",
                },
                {
                  label: "左副banner",
                  value: "2",
                },
                {
                  label: "右副banner",
                  value: "3",
                }
              ],
              multiple: false,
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
            title: "跳转链接类型",
            fieldType: "select",
            key: "linkType",
            defaults: "",
            selectOptions: {
              list: [
                {
                  label: "本小程序内页面",
                  value: "1",
                },
                {
                  label: "公众号文章",
                  value: "2",
                },
                {
                  label: "其他小程序",
                  value: "3",
                }
              ],
              multiple: false,
            },
          },
          {
            title: "绑定跳转链接",
            fieldType: "input",
            key: "link",
            defaults: "",
          },
          {
            title: "排序(越大越靠前)",
            fieldType: "input",
            key: "sort",
            defaults: "0",
          },
          {
            title: "其他小程序appid（链接类型选择【其他小程序】请必须填写）",
            fieldType: "input",
            key: "otherAppid",
            defaults: "",
          },
          {
            title: "上传banner图 (上传banner图 (①社区笔记banner尺寸722*280或同比例图片；②会员活动banner尺寸750*570或同比例图片；③开单助手积分商城banner尺寸750*374或同比例图片；④培训通首页banner尺寸650*365或同比例图片；⑤会员首页banner尺寸750*480或同比例图片)",
            fieldType: "pic",
            key: "url",
            defaults: "",
            picOptions: {
              action: this.$baseUrl + "core/sys/upload",
            },
          },
          {
            title: "备注",
            fieldType: "input",
            key: "content",
            defaults: "",
          },
          {
            title: "是否发布",
            fieldType: "radio",
            key: "status",
            defaults: "",
            radioOptions: [
              {
                name: "发布",
                label: "1",
              },
              {
                name: "不发布",
                label: "2",
              },
            ],
          },
        ],
        //校验字段
        fieldRules: {
          url: [{ required: true, message: "请上传封面图" }],
          status: [{ required: true, message: "请选择是否发布" }],
          templateId: [{ required: true, message: "请选择千人千面模板" }],
          bannerType: [{ required: true, message: "请选择banner类型" }],
          position: [{ required: true, message: "请选择banner位置" }],
          title: [{ required: true, message: "请输入稿件标题" }],
          linkType: [{ required: true, message: "请选择链接类型" }],
          link: [{ required: true, message: "请输入绑定链接" }],
        },
        menuApi: "bannerManage",
        submitFun: "addOrUpBanner", //提交接口
        detailFun: "getBannerDetail", //banner详情接口
      };
      return obj;
    },
  },
  created() {
    this.getListTemplate();
  },
  methods: {
    //分页获取banner列表
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);
      subapi._w.bannerManage.getBannerList(this.pageOpitons).then((res) => {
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
    //删除banner
    delBanner(id) {
      this.$confirm("此操作将永久删除该文件, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          subapi._w.bannerManage.delMainCarousel({ id }).then((res) => {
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
    //设置banner上下线
    setOnlineOrOffline(obj) {
      subapi._w.bannerManage.setBannerStatus(obj).then((res) => {
        if (res.err === 0) {
          this.$message.success(res.msg);
          this.getDatas();
        } else {
          this.$message.error(res.msg);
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
    //新增banner
    addBanner() {
      this.dialogTitle = "新增Banner";
      this.isShowFooter = false;
      this.$refs.addBannerRef.openDialog();
    },
  },
};
</script>
<style lang="scss" scoped>
.todoList_main {
  padding: 0 14px;
}

::v-deep .imgDialogNote {
  .el-dialog__header {
    background-color: #fff !important;
  }
}

::v-deep .imgDialogActivity {
  .el-dialog__header {
    background-color: #fff !important;
  }
}
</style>
