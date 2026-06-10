/**
  RFM人群标签
 */
<template>
  <div class="userTitle_main">
    <div class="title">RFM人群标签</div>
    <xt-table-page
      class="xt_table_page"
      :columns="columns"
      :data="datas"
      :total="total"
      tableTitle="RFM人群标签列表"
      :route-data="routeData"
      :buttons-in-row="false"
      :showPageSize="false"
      :table-title="tTitle"
      @on-change="getData"
    >
    <template slot="tableHeaderRight">
        <el-button size="mini" type="primary" @click="goRfmData"
          >跳转到RFM人群报表</el-button
        >
      </template>
    </xt-table-page>
    <!-- 新增/编辑 -->
    <AddTitle
      ref="addRfmRef"
      :drawDialogOptions="drawDialogOptions"
      :isShowFooter="isShowFooter"
      @on-success="getDatas"
    />
  </div>
</template>

<script>
import subapi from "@/api/subapi";
import XtTablePage from "_c/XtTablePage/index";
import AddTitle from "@/xtcomponents/DrawDialog";
import { RfmType } from "@/utils/formatterConfig";
export default {
  components: { XtTablePage, AddTitle },
  data() {
    return {
      total: 0,
      id: "",
      datas: [],
      routeData: { name: "tagManage_rfmTag_index" },
      vars: {},
      selectDatas: [],
      themeId: "",
      tTitle: "",
      loading: false, //按钮loading
      contributeDetailDialog: false, //投稿详情弹窗
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
      dialogTitle: "", //弹窗标题
      isShowFooter: false,
      fieldArr: [],
    };
  },
  computed: {
    columns() {
      let arr = [
        {
          title: "标签名称",
          key: "name",
          minWidth: 250,
          align: "center",
          searchable: false,
          link: true,
          eventHandler: (e) => {
            this.isShowFooter = true
            this.dialogTitle = "Rfm人群标签详情"
            this.$refs.addRfmRef.openDialog(e);
          },
        },
        {
          title: "类型",
          key: "type",
          width: 200,
          align: "center",
          searchable: false,
          formatter: function (row) {
            return RfmType[row.type];
          },
        },
        {
          title: "备注",
          key: "content",
          minWidth: 250,
          align: "center",
          searchable: false,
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
                    this.dialogTitle = "编辑Rfm人群标签";
                    this.isShowFooter = false;
                    this.$refs.addRfmRef.openDialog({id:params.row.id});
                  },
                },
              },
              "编辑"
            );
            btns = [btn1];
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
        fieldList: [
          {
            title: "标签名称",
            fieldType: "input",
            key: "name",
            defaults: "",
          },
          {
            title: "标签类型",
            fieldType: "select",
            key: "type",
            defaults: "",
            selectOptions: {
              list: [
                {
                  label: "重要价值用户",
                  value: "1",
                },
                {
                  label: "重要发展用户",
                  value: "2",
                },
                {
                  label: "重要保持用户",
                  value: "3",
                },
                {
                  label: "重要挽留用户",
                  value: "4",
                },
                {
                  label: "一般价值用户",
                  value: "5",
                },
                {
                  label: "一般发展用户",
                  value: "6",
                },
                {
                  label: "一般保持用户",
                  value: "7",
                },
                {
                  label: "一般挽留用户",
                  value: "8",
                },
              ],
              multiple: false,
            },
          },
          {
            title: "备注",
            fieldType: "input",
            key: "content",
            defaults: "",
          },
        ],
        //校验字段
        fieldRules: {
          name: [{ required: true, message: "请输入标签名称" }],
          type: [{ required: true, message: "请选择标签类型" }],
        },
        menuApi: "tagManage",
        submitFun: "addOrUpRfmTag", //提交接口
        detailFun: "getRfmTagDetails", //头衔详情接口
      };
      return obj;
    },
  },
  created() {},
  methods: {
    //分页获取用户头衔列表
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);
      subapi._w.tagManage.getRfmTagPageList(this.pageOpitons).then((res) => {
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
    //新增用户标签
    addRefTag() {
      this.dialogTitle = "新增Rfm人群标签";
      this.isShowFooter = false;
      this.$refs.addRfmRef.openDialog();
    },
    //删除用户头衔
    delRfmTag(id) {
      this.$confirm("此操作将永久删除该标签, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          subapi._w.tagManage.delRfmTag({ id }).then((res) => {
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
    goRfmData(){
      this.$router.push({name:'dataReport_rfmData'})
    }
  },
};
</script>
<style lang="scss" scoped>
.userTitle_main {
  padding: 0 14px;
}
</style>
