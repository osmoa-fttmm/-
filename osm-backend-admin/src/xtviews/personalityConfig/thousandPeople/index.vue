/**
  千人千面模板列表
 */
<template>
  <div class="integralManage_main">
    <xt-table-page
      class="xt_table_page"
      :columns="columns"
      :data="datas"
      :total="total"
      tableTitle="千人千面模板列表"
      :route-data="routeData"
      :buttons-in-row="false"
      :showPageSize="false"
      @on-change="getData"
    >
      <template slot="tableHeaderRight">
        <el-button
          style="margin-left: 16px"
          type="primary"
          size="mini"
          @click="addIntegralRule"
          >新增模板</el-button
        >
      </template>
    </xt-table-page>
  </div>
</template>

<script>
import subapi from "@/api/subapi";
import XtTablePage from "_c/XtTablePage/index";
import { formatDateTime, openPage } from "@/utils/utils.js";
export default {
  name: "integral_manage",
  components: { XtTablePage },
  data() {
    return {
      total: 0,
      id: "",
      datas: [],
      routeData: { name: "personalityConfig_thousandPeople_index" },
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
    };
  },
  computed: {
    columns() {
      let arr = [
        {
          title: "模板名称",
          key: "templateName",
          align: "center",
          minWidth: 180,
          searchable: true,
        },
        {
          title: "模板ID",
          key: "id",
          align: "center",
          width: 280,
          searchable: true,
        },
        {
          title: "模板状态",
          key: "status",
          sortable: true,
          width: 140,
          align: "center",
          searchable: true,
          selectlist: [
            {
              name: "使用中",
              value: 1,
            },
            {
              name: "未使用",
              value: 2,
            },
          ],
          textColor: function (row) {
            if (row.status == 1) {
              return "#59C23A";
            } else if (row.status == 2) {
              return "#F56C6C";
            }
          },
          formatter: function (row) {
            return row.status == 1 ? "使用中" : "未使用";
          },
        },
        {
          title: "创建时间",
          key: "createAt",
          width: 170,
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
          width: 180,
          align: "center",
          render: (h, params) => {
            let btns = [];
            let btn1 = h(
              "el-button",
              {
                props: {
                  size: "small",
                  type: "text",
                },
                on: {
                  click: () => {
                    let vm = this;
                    openPage(
                      vm,
                      "personalityConfig_thousandPeople_addTemplate",
                      {
                        id: params.row.id,
                      }
                    );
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
                  disabled: params.row.type == 1,
                },
                on: {
                  click: () => {
                    this.$confirm("是否复制该模板?", "提示", {
                      confirmButtonText: "确定",
                      cancelButtonText: "取消",
                      type: "warning",
                    }).then(() => {
                      this.copyTemplate(params.row.id);
                    });
                  },
                },
              },
              "复制该模板"
            );
            let btn3 = h(
              "el-button",
              {
                props: {
                  size: "small",
                  type: "text",
                  disabled: params.row.status == 1,
                },
                on: {
                  click: () => {
                    this.delDifferentTemplate(params.row.id);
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
  },
  created() {},
  methods: {
    //分页获取官方投稿列表
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);
      subapi._w.templateManage.getTemplateList(this.pageOpitons).then((res) => {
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
    // 新增模板
    addIntegralRule() {
      const vm = this;
      openPage(vm, "personalityConfig_thousandPeople_addTemplate", { id: "s" });
    },
    //删除模板
    delDifferentTemplate(id) {
      this.$confirm("此操作将永久删除该模板, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      }).then(() => {
        subapi._w.templateManage.delDifferentTemplate({ id }).then((res) => {
          if (res.err === 0) {
            this.$message.success(res.msg);
            this.getDatas();
          } else {
            this.$message.error(res.msg);
          }
        });
      });
    },
    copyTemplate(id) {
      this.getTemplateDetail(id);
    },
    //获取模板详情
    async getTemplateDetail(id) {
      let deleteKey = [
        "createAt",
        "createBy",
        "currpage",
        "id",
        "delFlag",
        "pagesize",
        "updateAt",
        "updateBy",
        "remark",
      ];
      let { data: res } = await subapi._w.templateManage.getTemplateDetail({
        id,
      });
      for (let key in res) {
        if (deleteKey.includes(key)) {
          delete res[key];
        }
        if (res.peopleLabelList && res.peopleLabelList.length > 0) {
          for (let item of res.peopleLabelList) {
            for (let e in item) {
              if (deleteKey.includes(e)) {
                delete item[e];
              }
              delete item.templateId;
            }
          }
        }
        if (res.peopleStoreList && res.peopleStoreList.length > 0) {
          for (let item of res.peopleStoreList) {
            for (let e in item) {
              if (deleteKey.includes(e)) {
                delete item[e];
              }
              delete item.templateId;
            }
          }
        }
      }
      res.status = "2";
      res.useCount = 0;
      res.templateName += "copy";
      this.submitTemplate(res);
    },
    //提交表单
    submitTemplate(obj) {
      subapi._w.templateManage.addOrUpTemplate(obj).then((res) => {
        if (res.err === 0) {
          this.$message.success("复制成功!");
          this.getDatas();
        } else {
          this.$message.error(res.msg);
        }
      });
    },
    // 设置规则上下线
    setOnLineOrOffLine(val) {
      subapi._w.integralManage.setRuleStatus(val).then((res) => {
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
  },
};
</script>
<style lang="scss" scoped>
.integralManage_main {
  padding: 14px 14px 0;
}
</style>
