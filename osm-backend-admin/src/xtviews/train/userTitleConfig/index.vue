/**
 * 头衔配置
 */
<template>
  <div class="userTag_main" v-if="isAdd && isDetail && isEdit ">
    <div class="title">头衔配置</div>
    <xt-table-page
      class="xt_table_page"
      :columns="columns"
      :data="datas"
      :total="total"
      tableTitle="头衔配置列表"
      :route-data="routeData"
      :buttons-in-row="false"
      :showPageSize="false"
      @on-change="getData"
      @selectChange="selectChange"
    >
      <template slot="tableHeaderRight">
        <el-button size="mini" type="danger" icon="el-icon-delete-solid" @click="batchDel"
          >批量删除</el-button
        >
        <el-button size="mini" type="primary" icon="el-icon-circle-plus" @click="AddNotices"
          >新增头衔配置</el-button
        >
      </template>
    </xt-table-page>
 </div>

  <AddUserTitle :actParams="actParams" @closeForm="isAdd = true" v-else-if="!isAdd" />
  <DetailUserTitle :actParams="actParams" @closeForm="isDetail = true"  v-else-if="!isDetail"/>
  <EditUserTitle :actParams="actParams" @closeForm="isEdit = true"  v-else-if="!isEdit"/>
</template>

<script>
import subapi from "@/api/subapi";
import XtTablePage from "_c/XtTablePage/index";
import { formatDateTime } from "@/utils/utils.js";
import AddUserTitle from "./addUserTitle.vue";
import DetailUserTitle from "./detailUserTitle.vue";
import EditUserTitle from "./editUserTitle.vue";
export default {
  components: { XtTablePage,AddUserTitle,EditUserTitle,DetailUserTitle},
  data() {
    return {
      total: 0,
      id: "",
      datas: [],
      loadingUrlShort: false,
      autoReplyList: {},
      isShowFooter: false,
      routeData: { name: "train_userTitleConfig" },
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
      dialogTitle: "",
      loading: false,
      isAdd: true,
      actParams: {
        id: "",
      },
      isDetail: true,
      isEdit: true,
      selectedList: [],
      ruleList: [],
    };
    
  },
  computed: {
    columns() {
      let arr = [
        { title: "", key: "selection", align: "center" },
        {
          title: "名称",
          key: "title",
          minWidth: 180,
          align: "center",
          link: true,
          searchable: true,
          eventHandler: (e) => {
            this.isDetail = false;
            this.actParams = {
              id: e.id,
            };
            
          },
        },
        {
          title: "类型",
          key: "titleType",
          minWidth: 180,
          align: "center",
          searchable: true,
          formatter: function (row) {
            return `<span>${row.titleType ? row.titleType : "-"}</span>`;
          },
        },
        {
          title: "作用点",
          key: "point",
          minWidth: 180,
          align: "center",
          formatter: function (row) {  
            return this.formatPName(row.point);  
            // 使用.bind(this)来确保 `this` 的正确绑定
            // bind() 方法创建一个新的函数，在 bind() 被调用时，这个新函数的 this 被指定为 bind() 的第一个参数，其余参数作为新函数的参数供调用时使用。
            // bind(this) 则是将当前函数的this指向当前组件实例
          }.bind(this),
        },
        {
          title: "规则",
          key: "rule",
          minWidth: 180,
          align: "center",
          formatter: (row) => this.formatRName(row.rule) // 使用箭头函数来确保 `this` 的正确绑定 
        },
        {
          title: "类型",
          key: "titleType",
          minWidth: 180,
          align: "center",
          formatter: function (row) {
            return `<span>${row.titleType ? row.titleType : "-"}</span>`;
          },
        },
        {
          title: "图片",
          key: "titleImage",
          minWidth: 180,
          align: "center",
          formatter: function (row) {
            return `<img loading="lazy" width='100%' src="${row.titleImage}" />`;
          },
        },
        {
          title: "创建时间",
          key: "createAt",
          minWidth: 180,
          align: "center",
          formatter: function (row) {
            return formatDateTime(row.createAt);
          },
        },
        {
          title: "备注",
          key: "remark",
          minWidth: 180,
          align: "center",
          formatter: function (row) {
            return `<span>${row.remark ? row.remark : "-"}</span>`;
          },
        },
        {
          title: "操作",
          key: "handleBtn",
          minWidth: 300,
          align: "center",
          render: (h, params) => {
            let btns = [];
            let btn2 = h(
              "el-button",
              {
                props: {
                  size: "mini",
                  type: "primary",
                  icon: "el-icon-edit",
                  plain: true,
                  round: true,
                },
                on: {
                  click: () => {
                    this.editNotice(params.row.id);
            
                  },
                },
              },
              "编辑头衔配置"
            );
            let btn3 = h(
              "el-button",
              {
                props: {
                  size: "mini",
                  type: "danger",
                  icon: "el-icon-delete",
                  plain: true,
                  round: true,
                },
                on: {
                  click: () => {
                    this.deleteMultimedia(params.row.id);
                  },
                },
              },
              "删除"
            );
            btns = [ btn2,btn3];
            return h("div", btns);
          },
        },
      ];
      return arr;
    },
  },
  created() {

  },
  methods: {
    //分页获取头衔配置列表
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);
      subapi._w.trainManage.getTitlePageList(this.pageOpitons).then((res) => {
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
        this.getRuleList();
        this.getDatas();
      }
    },
    // 获取规则选择列表
    getRuleList() {
      subapi._w.trainManage.getTitleRuleSelectList().then((res) => {
        if (res.err === 0) {
          let options = [];
          let rs = res.data;
          rs.forEach((item) => {
            options.push({
              value: item.code,
              label: item.name,
              children: [],
            });
            item.rule.forEach((ele) => {
              options[options.length - 1].children.push({
                value: ele.code,
                label: ele.name,
              });
            });
          });
          this.ruleList = options;

          // example: children中的value代表rule,ruleList中的value代表point
          // ruleList = [
          //   {
          //     value: "1",
          //     label: "分类下课程学习完课情况",
          //     children: [
          //       {
          //         value: "1",
          //         label: "分类下课程首次完课",
          //       },
          //       {
          //         value: "2",
          //         label: "分类下课程完课率超过50%",
          //       },
          //       {
          //         value: "3",
          //         label: "分类下课程完课100%",
          //       },
          //     ],
          //   },
          //   {
          //     value: "2",
          //     label: "考试通过情况",
          //     children: [
          //       {
          //         value: "4",
          //         label: "考试情况100分",
          //       },
          //     ],
          //   },
          // ];
          console.log(this.ruleList);
        }
      });
    },
    formatPName(ponit) {
      //计算pointName
      let pointName = "";
      this.ruleList.forEach((item) => {
        if (item.value == ponit) {
          pointName = item.label;
        } else {
          item.children.forEach((ele) => {
            if (ele.value == ponit) {
              pointName = ele.label;
            }
          });
        }
      });
      return pointName;
    },
    formatRName(rule) {
      //计算ruleName
      let ruleName = "";
      this.ruleList.forEach((item) => {
        item.children.forEach((ele) => {
          if (ele.value == rule) {
            ruleName = ele.label;
          }
        });
      });
      return ruleName;
    },
    selectChange(val) {
      let arr = [];
      if (val.length > 0) {
        val.forEach((ele) => {
  
          arr.push(ele.id);
        });
      }
      this.selectedList = arr;
  
    },
    //删除头衔配置
    deleteMultimedia(id) {
      this.$confirm("是否删除该头衔配置, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          subapi._w.trainManage.deleteTitle({ id }).then((res) => {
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
    batchDel() {
      if (this.selectedList.length > 0) {
        let obj = {
          idList: this.selectedList,
        };
        this.$confirm("确定删除选中的头衔配置?", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        }).then(() => {
          subapi._w.trainManage.batchDeleteTitle(obj).then((res) => {
            if (res.err === 0) {
              this.getDatas();
              this.$message.success(res.msg);
            } else {
              this.$message.error(res.msg);
            }
          });
        });
      } else {
        this.$message({
          message: "请至少选择一个要需要删除的头衔配置",
          type: "warning",
        });
      }
    },

    //新增头衔配置
    AddNotices() {
      this.isAdd = false;
      this.actParams = {
        id: "s",
      };
    },
    editNotice(id) {
      this.isEdit = false;
      this.actParams = {
        id: id,
      };
    },
    closeForm(ref) {
      this.$refs[ref].resetFields();
    },
    formatDateTime,
  },
};
</script>
<style lang="scss" scoped>
.userTag_main {
  padding: 0 14px;
}
</style>
