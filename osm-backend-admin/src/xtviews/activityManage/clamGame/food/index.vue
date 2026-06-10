/**
 * 食物配置配置
 */
<template>
  <div class="userTag_main" v-if="isAdd && isDetail && isEdit && isCourseDetail ">
    <div class="title">食物配置管理</div>
    <xt-table-page class="xt_table_page" :columns="columns" :data="datas" :total="total" tableTitle="食物配置列表" :route-data="routeData" :buttons-in-row="false" :showPageSize="false" @on-change="getData"
      @selectChange="selectChange">
      <template slot="tableHeaderRight">
        <el-button size="mini" type="danger" icon="el-icon-delete-solid" @click="batchDel">批量删除</el-button>
        <el-button v-if="!isAlreadySetSun" size="mini" type="primary" icon="el-icon-circle-plus" @click="AddNotices(1)">新增阳光配置</el-button>
        <el-button v-if="!isAlreadySetAlgae" size="mini" type="primary" icon="el-icon-circle-plus" @click="AddNotices(2)">新增藻类配置</el-button>
      </template>
    </xt-table-page>
  </div>
  <Add :actParams="actParams" @closeForm="isAdd = true" v-else-if="!isAdd" />
  <Edit :actParams="actParams" @closeForm="isEdit = true" v-else-if="!isEdit" />
  <Detail :actParams="actParams" @closeForm="isDetail = true" v-else-if="!isDetail" />
</template>

<script>
import subapi from "@/api/subapi";
import XtTablePage from "_c/XtTablePage/index";
import { formatDateTime } from "@/utils/utils.js";
import Add from "./add.vue";
import Detail from "./detail.vue";
import Edit from "./edit.vue";
export default {
  components: {
    XtTablePage,
    Add,
    Edit,
    Detail
  },
  data() {
    return {
      total: 0,
      id: "",
      datas: [],
      loadingUrlShort: false,
      autoReplyList: {},
      isShowFooter: false,
      routeData: { name: "activityManage_clamGame_food_index" },
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
      dialogTitle: "",
      loading: false,
      isAdd: true,
      isCourseDetail: true,
      actParams: {
        id: "",
      },
      isDetail: true,
      isEdit: true,
      selectedList: [],
      isAlreadySetSun:false,        // 是否已经设置阳光
      isAlreadySetAlgae:false,      // 是否已经设置藻类
    };
  },
  computed: {
    columns() {
      let arr = [
        { title: "", key: "selection", align: "center" },
        {
          title: "食物名称",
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
          key: "type",
          width: 120,
          align: "center",
          searchable: true,
          selectlist: [
            { name: "阳光", value: "1" },
            { name: "藻类", value: "2" },
          ],
          formatter: function (row) {
            return `<span class="el-tag el-tag--medium ${
              row.type == "1" ? "el-tag--success" : "el-tag--info"
            }">${row.type == "1" ? "阳光" : "藻类"}</span>`;
          },
        },
        {
          title: "喂养一次提供经验值",
          key: "experienceProvide",
          minWidth: 180,
          align: "center",
          formatter: function (row) {
            return `<span>${row.experienceProvide ? row.experienceProvide : "未配置"}</span>`;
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
              "编辑食物配置"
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
                    this.delQuestions(params.row.id);
                  },
                },
              },
              "删除"
            );
            btns = [btn2, btn3];
            return h("div", btns);
          },
        },
      ];
      return arr;
    },
  },
  created() {
    // this.getListTemplate();
  },
  methods: {
    //分页获取规格列表
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);
      subapi._w.clamGame.getFoodPageList(this.pageOpitons).then((res) => {
        if (res.err === 0) {
          this.$store.commit("user/SET_TABLELOADING", false);
          this.datas = res.data.list;
          // 是否展示新增按钮，遍历this.datas，如果有一个type为1，就不展示新增阳光配置按钮，如果有一个type为2，就不展示新增藻类配置按钮
          this.isAlreadySetSun = this.datas.some(item => item.type == 1 || item.type == '1');
          this.isAlreadySetAlgae = this.datas.some(item => item.type == 2 || item.type == '2');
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
    selectChange(val) {
      let arr = [];
      if (val.length > 0) {
        val.forEach((ele) => {
          arr.push(ele.id);
        });
      }
      this.selectedList = arr;
      console.log(this.selectedList);
    },
    //删除食物配置
    delQuestions(id) {
      this.$confirm("是否删除该食物配置, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          subapi._w.clamGame.deleteFood({ id }).then((res) => {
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
        this.$confirm("确定删除选中的食物配置?", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        }).then(() => {
          subapi._w.clamGame.deleteBatchFood(obj).then((res) => {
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
          message: "请至少选择一个需要删除的食物配置",
          type: "warning",
        });
      }
    },

    //新增食物配置
    AddNotices(type) {
      this.isAdd = false;
      this.actParams = {
        id: "s",
        type: type,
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
