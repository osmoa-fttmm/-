/**
  产品信息
 */
<template>
  <div class="productInfo_main">
    <div class="title">产品信息</div>
    <xt-table-page
      class="xt_table_page"
      :columns="columns"
      :data="datas"
      :total="total"
      tableTitle="产品信息列表"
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
          @click="addBrandProduct"
          >新增草稿</el-button
        >
        <el-button
          style="margin-left: 16px"
          type="primary"
          size="mini"
          @click="goSort"
          >一级分类上下线</el-button
        >
        <el-button type="danger" size="mini" @click="batchDelete"
          >批量删除</el-button
        >
      </template>
    </xt-table-page>
    <!-- 新增草稿 -->
    <AddManuscript
      ref="addProductRef"
      :dialogOptions="dialogOptions"
      @on-success="getDatas"
    />
    <!-- 一级分类列表 -->
    <SortList ref="sortListRef" />
  </div>
</template>

<script>
import subapi from "@/api/subapi";
import XtTablePage from "_c/XtTablePage/index";
// 新增稿件
import AddManuscript from "./addProduct";
import SortList from "./sortList.vue";
import { BrandStoryStatus } from "@/utils/formatterConfig";
import { formatDateTime, copyUsername } from "@/utils/utils.js";
export default {
  name: "content_productInfo",
  components: { XtTablePage, AddManuscript, SortList },
  data() {
    return {
      total: 0,
      id: "",
      datas: [],
      routeData: { name: "content_productInfo_index" },
      selectDatas: [],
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
      reviewDialog: false, //审核弹窗
      manuscriptStatus: "",
      approveStatus: "", //发布状态
      virtuaUserList: [], //虚拟用户
      dialogTitle: "新增产品",
      selectedList: [], //选中数据
      templateList:[],
    };
  },
  computed: {
    columns() {
      let arr = [
        { title: "", key: "selection", align: "center" },
        {
          title: "产品名称",
          key: "title",
          align: "center",
          minWidth: 200,
          searchable: true,
          showOverflowTooltip: true,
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
          key: "productsStatus",
          align: "center",
          width: 120,
          searchable: false,
          textColor: function (row) {
            // 发布中
            if (row.productsStatus == 1) {
              return "#59C23A";
            } else if (row.productsStatus == 2) {
              //未发布
              return "#E6A23C";
            } else {
              return "#F56C6C";
            }
          },
          formatter: function (row) {
            return BrandStoryStatus[row.productsStatus];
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
          title: "排序",
          key: "sortValue",
          align: "center",
          searchable: false,
        },
        {
          title: "一级分类",
          key: "topCategoryName",
          width: 120,
          align: "center",
          searchable: false,
        },
        {
          title: "二级分类",
          key: "secondarySortName",
          width: 120,
          align: "center",
          searchable: false,
        },
        {
          title: "操作",
          key: "handleBtn",
          minWidth: 230,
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
                      params.row.productsStatus == 2
                        ? "确定发布该产品?"
                        : "确定下线该产品?",
                      "提示",
                      {
                        confirmButtonText: "确定",
                        cancelButtonText: "取消",
                        type: "warning",
                      }
                    )
                      .then(() => {
                        this.setProductStatus(params.row);
                      })
                      .catch(() => {});
                  },
                },
              },
              params.row.productsStatus == 1 ? "下线" : "发布"
            );
            let btn2 = h(
              "el-button",
              {
                props: { size: "mini", type: "text" },
                on: {
                  click: () => {
                    this.dialogTitle = "编辑产品";
                    this.$refs.addProductRef.openDialog(params.row);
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
                    let obj = {
                      productsIdList: [params.row.id],
                    };
                    this.delBrandProducts(obj);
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
                    let str = `/pages/prod/proDetail?id=${params.row.id}`;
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
                    this.$router.push({
                      name: "monitorReport_productMonitor_index",
                      params: { id: params.row.id },
                    });
                  },
                },
              },
              "监测"
            );
            btns = [btn1, btn2, btn3, btn4, btn5];
            return h("div", btns);
          },
        },
      ];
      return arr;
    },
    // 弹窗表单配置
    dialogOptions() {
      let obj = {
        width: "800px",
        title: this.dialogTitle,
        labelPosition: "top",
        fieldList: [
          {
            title:
              "产品图片( 请选择一张作为封面图, 封面图尺寸建议83*89或同比例图片, 产品图片尺寸建议350*500或同比例图片)",
            fieldType: "pics",
            key: "picture",
            defaults: [],
            picOptions: {
              action: this.$baseUrl + "/core/sys/upload",
              limit: 9,
            },
          },
          {
            title: "封面图是否显示在详情中",
            fieldType: "select",
            key: "showCoverImage",
            defaults: "",
            selectOptions: {
              list: [
                {
                  label: "展示",
                  value: "1",
                },
                {
                  label: "不展示",
                  value: "2",
                },
              ],
              multiple: false,
            },
          },
          {
            title: "产品标题",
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
              action: this.$baseUrl + "/core/sys/upload",
              limit: 1,
            },
          },
          {
            title: "排序值",
            fieldType: "input",
            key: "sortValue",
            defaults: "",
          },
          {
            title: "封面图片",
            fieldType: "hidden",
            key: "coverImage",
            defaults: "",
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
          templateId: [{ required: true, message: "请选择千人千面模板", trigger: "change" }],
          picture: [
            { required: true, message: "请选择稿件图片", trigger: "change" },
          ],
          title: [
            { required: true, message: "请输入产品标题", trigger: "blur" },
            { max: 25, message: "长度不能超过 25 个字符", trigger: "blur" },
          ],
          praise: [
            { required: true, message: "请输入初始点赞数", trigger: "blur" },
          ],
          sortValue: [
            { required: true, message: "请输入排序值", trigger: "blur" },
          ],
          isShowCoverImg: [
            {
              required: true,
              message: "请选择封面图是否显示在详情中",
              trigger: "change",
            },
          ],
          userId: [
            { required: true, message: "请选择发稿用户", trigger: "change" },
          ],
        },
        menuApi: "contents",
        submitFun: "addBrandProduct",
        detailFun: "getBrandProductDetail",
      };
      return obj;
    },
  },
  created() {
    this.getVirtuaUser();
    this.getListTemplate();
  },
  methods: {
    // 分页获取品牌产品列表
    getDatas() {
      if (!this.approveStatus) delete this.pageOpitons.productsStatus;
      this.$store.commit("user/SET_TABLELOADING", true);
      subapi._w.contents.getBrandProductList(this.pageOpitons).then((res) => {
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
        this.pageOpitons.productsStatus = this.approveStatus;
        this.getDatas();
      }
    },
    // 复制
    copyUsername,
    setProductStatus(row) {
      let obj = {
        id: row.id,
        productsStatus: row.productsStatus == 1 ? 2 : 1,
      };
      subapi._w.contents.setBrandProduct(obj).then((res) => {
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
          // this.newIdArr = this.newIdArr.filter(ele=>ele!=a.id)
        }
      });
    },
    //删除品牌产品
    delBrandProducts(val) {
      this.$confirm("此操作将永久删除该文件, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          subapi._w.contents.delBrandProducts(val).then((res) => {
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
    //批量删除
    batchDelete() {
      if (this.selectedList.length > 0) {
        let obj = {
          productsIdList: this.selectedList,
        };
        this.delBrandProducts(obj);
      } else {
        this.$message({
          message: "请至少选择一条数据",
          type: "warning",
        });
      }
    },
    //批量选择
    selectChange(val) {
      let arr = [];
      if (val.length > 0) {
        val.forEach((ele) => {
          arr.push(ele.id);
        });
      }
      this.selectedList = arr;
    },
    // 发布状态筛选
    approveChange() {
      this.pageOpitons.currpage = 1;
      this.pageOpitons.pagesize = 10;
      this.pageOpitons.productsStatus = this.approveStatus;
      this.getDatas();
    },
    // 新增品牌产品
    addBrandProduct() {
      this.dialogTitle = "新增产品";
      this.$refs.addProductRef.openDialog();
    },
    goSort() {
      this.$refs.sortListRef.openDialog();
    },
    // 关闭审核弹窗
    closeDialog() {
      this.id = "";
      this.manuscriptStatus = "";
    },
    // Object.assign(this.$data, this.$options.data.call(this));
  },
};
</script>

<style lang="scss" scoped>
.productInfo_main {
  padding: 0 14px;
  color: #4d80bf;
}
</style>
