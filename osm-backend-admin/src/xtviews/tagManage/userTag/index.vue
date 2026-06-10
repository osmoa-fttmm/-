/**
 * 用户标签
 */
<template>
  <div class="userTag_main">
    <div class="title">用户标签</div>
    <xt-table-page
      class="xt_table_page"
      :columns="columns"
      :data="datas"
      :total="total"
      tableTitle="用户标签列表"
      :route-data="routeData"
      :buttons-in-row="false"
      :showPageSize="false"
      @on-change="getData"
    >
      <template slot="tableHeaderRight">
        <el-button size="mini" type="primary" @click="addUserTag"
          >新增标签</el-button
        >
      </template>
    </xt-table-page>
    <!-- 新增/编辑 -->
    <AddUserTag
      ref="addUserTagRef"
      :drawDialogOptions="drawDialogOptions"
      :isShowFooter="isShowFooter"
      @on-success="getDatas"
    />
    <!-- 粉丝人群 -->
    <TagCrowd ref="tagCrowdRef" @updateDatas="getDatas" />
  </div>
</template>

<script>
import subapi from "@/api/subapi";
import XtTablePage from "_c/XtTablePage/index";
import AddUserTag from "@/xtcomponents/DrawDialog";
// 人群
import TagCrowd from "./tagCrowd";
import { formatDateTime } from "@/utils/utils.js";
export default {
  components: { XtTablePage, AddUserTag, TagCrowd },
  data() {
    return {
      total: 0,
      id: "",
      datas: [],
      routeData: { name: "tagManage_userTag_index" },
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
      dialogTitle: "", //弹窗标题
      isShowFooter: false,
      drawFieldList: [],
      userTagList: [],
    };
  },
  computed: {
    columns() {
      let arr = [
        {
          title: "标签名称",
          key: "name",
          minWidth: 140,
          align: "center",
          searchable: true,
          link: true,
          eventHandler: (e) => {
            this.drawFieldList = [
              {
                title: "标签分类",
                fieldType: "cascader",
                key: "tagSort",
                defaults: [],
                selectOptions: {
                  list: this.userTagList,
                },
              },
              {
                title: "标签名称",
                fieldType: "input",
                key: "name",
                defaults: "",
              },
              {
                title: "备注",
                fieldType: "input",
                key: "content",
                defaults: "",
              },
              {
                title: "圈中人数",
                fieldType: "input",
                key: "numberOfPeople",
                defaults: "",
              },
              {
                title: "创建时间",
                fieldType: "input",
                key: "createAt",
                defaults: "",
              },
            ];
            this.isShowFooter = true;
            this.dialogTitle = "用户标签详情";
            this.$refs.addUserTagRef.openDialog(e);
          },
        },
        {
          title: "一级类目",
          key: "topCategoryName",
          align: "center",
          minWidth: 140,
        },
        {
          title: "标签类目",
          key: "tagSort",
          align: "center",
          searchtype: "cascader",
          hideintabel:true,
          searchable: true,
          selectOptions: this.userTagList,
        },
        {
          title: "二级类目",
          key: "secondarySortName",
          align: "center",
          minWidth: 140,
        },
        {
          title: "圈中人数",
          key: "numberOfPeople",
          sortable: true,
          align: "center",
          searchable: true,
          width: 130,
          searchtype: "numRange",
        },
        {
          title: "创建时间",
          key: "createAt",
          width: 180,
          sortable: true,
          align: "center",
          searchtype: "daterange",
          formatter: function (row) {
            return formatDateTime(row.createAt);
          },
        },
        {
          title: "操作",
          key: "handleBtn",
          width: 130,
          align: "center",
          render: (h, params) => {
            let btns = [];
            let btn1 = h(
              "el-button",
              {
                props: { size: "mini", type: "text" },
                on: {
                  click: () => {
                    this.$refs.tagCrowdRef.openDialog(params.row);
                  },
                },
              },
              "人群"
            );
            let btn2 = h(
              "el-button",
              {
                props: {
                  size: "mini",
                  type: "text",
                  disabled: params.row.isUpdate == "2",
                },
                on: {
                  click: () => {
                    this.drawFieldList = [
                      {
                        title: "标签分类",
                        fieldType: "cascader",
                        key: "tagSort",
                        defaults: [],
                        selectOptions: {
                          list: this.userTagList,
                        },
                      },
                      {
                        title: "标签名称",
                        fieldType: "input",
                        key: "name",
                        defaults: "",
                      },
                      {
                        title: "备注",
                        fieldType: "input",
                        key: "content",
                        defaults: "",
                      },
                    ];
                    this.dialogTitle = "编辑用户标签";
                    this.isShowFooter = false;
                    this.$refs.addUserTagRef.openDialog(params.row);
                  },
                },
              },
              "编辑"
            );
            btns = [btn1, btn2];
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
        modal: true, //是否需要遮罩层
        labelPosition: "top",
        fieldList: this.drawFieldList,
        //校验字段
        fieldRules: {
          name: [{ required: true, message: "请输入标签名称" }],
          tagSort: [{ required: true, message: "请选择标签分类" }],
        },
        menuApi: "tagManage",
        submitFun: "addOrUpTag", //提交接口
        detailFun: "getTagDetail", //标签详情接口
      };
      return obj;
    },
  },
  created() {
    this.getUserTagSortList();
  },
  methods: {
    //分页获取用户标签列表
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);
      subapi._w.tagManage.getTagList(this.pageOpitons).then((res) => {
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
    // 获取分类列表
    getUserTagSortList() {
      subapi._w.tagManage.getUserTagSortList({}).then((res) => {
        if (res.err === 0) {
          let rs = res.data.list;
          rs.forEach((ele) => {
            ele.value = ele.id;
            ele.label = ele.sortName;
            if (ele.subList && ele.subList.length > 0) {
              ele.subList.forEach((item) => {
                item.value = item.id;
                item.label = item.sortName;
              });
              ele.children = ele.subList;
            }
          });
          this.userTagList = rs;
        }
      });
    },
    //新增用户标签
    addUserTag() {
      this.drawFieldList = [
        {
          title: "标签分类",
          fieldType: "cascader",
          key: "tagSort",
          defaults: [],
          selectOptions: {
            list: this.userTagList,
          },
        },
        {
          title: "标签名称",
          fieldType: "input",
          key: "name",
          defaults: "",
        },
        {
          title: "备注",
          fieldType: "input",
          key: "content",
          defaults: "",
        },
      ];
      this.dialogTitle = "新增用户标签";
      this.isShowFooter = false;
      this.$refs.addUserTagRef.openDialog();
    },
  },
};
</script>
<style lang="scss" scoped>
.userTag_main {
  padding: 0 14px;
}
</style>
