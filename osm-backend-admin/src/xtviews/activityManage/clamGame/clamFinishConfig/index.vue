/**
 * 完成奖励配置
 */
<template>
  <div class="userTag_main" v-if="isAdd && isDetail && isEdit">
    <div class="title">完成奖励管理</div>
    <xt-table-page class="xt_table_page" :columns="columns" :data="datas" :total="total" tableTitle="完成奖励列表" :route-data="routeData" :buttons-in-row="false" :showPageSize="false" @on-change="getData"
      @selectChange="selectChange">
      <template slot="tableHeaderRight">
        <el-button size="mini" type="danger" icon="el-icon-delete-solid" @click="batchDel">批量删除</el-button>
        <el-button size="mini" type="primary" icon="el-icon-circle-plus" @click="addCompletePrize">新增完成奖励</el-button>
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
      routeData: { name: "activityManage_clamGame_clamFinishConfig_index" },
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
      loading: false,
      isAdd: true,
      isDetail: true,
      isEdit: true,
      actParams: {
        id: "",
      },
    };
  },
  computed: {
    columns() {
      let arr = [
        { title: "", key: "selection", align: "center" },
        {
          title: "详情",
          key: "nameText",
          minWidth: 180,
          align: "center",
          link: true,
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
            { name: "珍珠币", value: "1" },
            { name: "实物礼品", value: "2" },
          ],
          formatter: function (row) {
            return `<span class="el-tag el-tag--medium ${
              row.type == "1" ? "el-tag--success" : "el-tag--primary"
            }">${row.type == "1" ? "珍珠币" : "实物礼品"}</span>`;
          },
        },
        {
          title: "上架状态",
          key: "status",
          width: 120,
          align: "center",
          searchable: true,
          
          selectlist: [
            { name: "上架", value: "1" },
            { name: "下架", value: "0" },
          ],
          formatter: function (row) {
            return `<span class="el-tag el-tag--medium ${
              row.status == "1" ? "el-tag--success" : "el-tag--info"
            }">${row.status == "1" ? "上架" : "下架"}</span>`;
          },
        },
        {
          title: "珍珠币数量",
          key: "quantity",
          minWidth: 180,
          align: "center",
          formatter: function (row) {
            return `<span>${row.quantity ? row.quantity : "0"}</span>`;
          },
        },
        {
          title: "礼品名称",
          key: "prizeNameString",
          minWidth: 180,
          align: "center",
          formatter: function (row) {
            return `<span>${row.prizeNameString ? row.prizeNameString : "-"}</span>`;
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
                    this.editCompletePrize(params.row.id);
                  },
                },
              },
              "编辑完成奖励"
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
                    this.delCompletePrize(params.row.id);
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
      subapi._w.clamGame.getCompletePrizePageList(this.pageOpitons).then((res) => {
        if (res.err === 0) {
          this.$store.commit("user/SET_TABLELOADING", false);
          this.datas = res.data.list;
          this.datas.forEach((ele) => {
            let prizeNameList = ele.clamGiftConfig
            let prizeNameString = ''
            if (prizeNameList != null) {
              prizeNameList.forEach((item) => {
                prizeNameString += item.name + '、'
              })
              ele.prizeNameString = prizeNameString.substring(0, prizeNameString.length - 1)
            }
            ele.nameText = '奖励详情'
          });
          console.log(this.datas);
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
    //删除完成奖励
    delCompletePrize(id) {
      this.$confirm("是否删除该完成奖励, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          subapi._w.clamGame.deleteCompletePrize({ id }).then((res) => {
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
        this.$confirm("确定删除选中的完成奖励?", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        }).then(() => {
          subapi._w.clamGame.deleteBatchCompletePrize(obj).then((res) => {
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
          message: "请至少选择一个需要删除的完成奖励",
          type: "warning",
        });
      }
    },

    //新增完成奖励
    addCompletePrize() {
      this.isAdd = false;
      this.actParams = {
        id: "s",
      };
    },
    editCompletePrize(id) {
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
